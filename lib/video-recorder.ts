/**
 * Video Recording Engine for Mapbox Earth Recorder
 * 
 * Provides browser-native canvas and screen recording functionality
 * with MediaRecorder API. Supports WebM output natively.
 */

export type RecordingMode = 'canvas' | 'screen';

export interface RecordingRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RecordingOptions {
  mode?: RecordingMode;
  duration?: number;
  videoBitsPerSecond?: number;
  frameRate?: number;
  mimeType?: string;
  width?: number;
  height?: number;
  includeAudio?: boolean;
  region?: RecordingRegion;
  selectRegion?: boolean;
}

export interface RecordingState {
  isRecording: boolean;
  isPaused: boolean;
  startTime: number | null;
  duration: number;
  progress: number;
}

export interface RecordingResult {
  blob: Blob;
  duration: number;
  size: number;
  format: string;
  downloadUrl: string;
}

export class VideoRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private chunks: BlobPart[] = [];
  private canvas: HTMLCanvasElement | null = null;
  private recordingState: RecordingState = {
    isRecording: false,
    isPaused: false,
    startTime: null,
    duration: 0,
    progress: 0
  };
  private progressInterval: NodeJS.Timeout | null = null;
  private autoStopTimeout: NodeJS.Timeout | null = null;
  
  // Event callbacks
  private onStateChange?: (state: RecordingState) => void;
  private onRecordingComplete?: (result: RecordingResult) => void;
  private onError?: (error: Error) => void;

  constructor(
    canvas: HTMLCanvasElement,
    options: {
      onStateChange?: (state: RecordingState) => void;
      onRecordingComplete?: (result: RecordingResult) => void;
      onError?: (error: Error) => void;
    } = {}
  ) {
    this.canvas = canvas;
    this.onStateChange = options.onStateChange;
    this.onRecordingComplete = options.onRecordingComplete;
    this.onError = options.onError;
  }

  /**
   * Check if video recording is supported by the browser
   */
  static isSupported(mode: RecordingMode = 'canvas'): boolean {
    if (typeof MediaRecorder === 'undefined') {
      return false;
    }

    if (mode === 'canvas') {
      return (
        typeof HTMLCanvasElement !== 'undefined' &&
        HTMLCanvasElement.prototype.captureStream !== undefined
      );
    } else if (mode === 'screen') {
      return (
        typeof navigator !== 'undefined' &&
        typeof navigator.mediaDevices !== 'undefined' &&
        typeof navigator.mediaDevices.getDisplayMedia !== 'undefined'
      );
    }

    return false;
  }

  /**
   * Get supported MIME types for recording
   */
  static getSupportedMimeTypes(): string[] {
    const types = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm;codecs=h264',
      'video/webm',
      'video/mp4;codecs=h264',
      'video/mp4'
    ];
    
    return types.filter(type => MediaRecorder.isTypeSupported(type));
  }

  /**
   * Start recording (canvas or screen)
   */
  async startRecording(options: RecordingOptions = {}): Promise<void> {
    const {
      mode = 'canvas',
      duration,
      videoBitsPerSecond = 2500000,
      frameRate = 30,
      mimeType,
      width,
      height,
      includeAudio = false
    } = options;

    if (!VideoRecorder.isSupported(mode)) {
      throw new Error(`${mode} recording is not supported in this browser`);
    }

    if (this.recordingState.isRecording) {
      throw new Error('Recording is already in progress');
    }

    if (mode === 'canvas' && !this.canvas) {
      throw new Error('Canvas not initialized for canvas recording');
    }

    try {
      // Get the best supported MIME type
      const supportedTypes = VideoRecorder.getSupportedMimeTypes();
      const selectedMimeType = mimeType && supportedTypes.includes(mimeType) 
        ? mimeType 
        : supportedTypes[0];

      if (!selectedMimeType) {
        throw new Error('No supported video format found');
      }

      // Get media stream based on recording mode
      if (mode === 'canvas') {
        await this.setupCanvasRecording(frameRate, width, height);
      } else if (mode === 'screen') {
        await this.setupScreenRecording(includeAudio, options.region, options.selectRegion);
      }

      if (!this.stream) {
        throw new Error(`Failed to capture ${mode} stream`);
      }

      // Create MediaRecorder with optimized settings
      const mediaRecorderOptions: MediaRecorderOptions = {
        mimeType: selectedMimeType,
        videoBitsPerSecond
      };

      this.mediaRecorder = new MediaRecorder(this.stream, mediaRecorderOptions);
      this.chunks = [];

      // Set up event handlers
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          this.chunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        this.handleRecordingStop(selectedMimeType);
      };

      this.mediaRecorder.onerror = (event) => {
        const error = new Error(`MediaRecorder error: ${(event as any).error?.message || 'Unknown error'}`);
        this.handleError(error);
      };

      // Start recording
      this.mediaRecorder.start(100);

      // Update recording state
      this.recordingState = {
        isRecording: true,
        isPaused: false,
        startTime: Date.now(),
        duration: 0,
        progress: 0
      };

      this.notifyStateChange();
      this.startProgressTracking(duration);

      // Auto-stop if duration is specified
      if (duration && duration > 0) {
        this.autoStopTimeout = setTimeout(() => {
          this.stopRecording();
        }, duration);
      }

      const audioInfo = mode === 'screen' && includeAudio ? ' with audio' : '';
      console.log(`🎬 Started ${mode} recording with ${selectedMimeType} at ${frameRate}fps, ${videoBitsPerSecond}bps${audioInfo}`);

    } catch (error) {
      this.handleError(error as Error);
    }
  }

  /**
   * Setup canvas recording
   */
  private async setupCanvasRecording(frameRate: number, width?: number, height?: number): Promise<void> {
    if (!this.canvas) {
      throw new Error('Canvas not initialized');
    }

    // Resize canvas if needed
    if (width && height && (this.canvas.width !== width || this.canvas.height !== height)) {
      this.canvas.width = width;
      this.canvas.height = height;
    }

    // Capture stream from canvas
    this.stream = this.canvas.captureStream(frameRate);
  }

  /**
   * Setup screen recording using Screen Capture API
   */
  private async setupScreenRecording(includeAudio: boolean = false, region?: RecordingRegion, selectRegion?: boolean): Promise<void> {
    try {
      const displayMediaOptions: DisplayMediaStreamOptions = {
        video: {
          mediaSource: 'screen',
          width: { ideal: region?.width || 1920 },
          height: { ideal: region?.height || 1080 },
          frameRate: { ideal: 30 }
        } as MediaTrackConstraints,
        audio: includeAudio,
        ...(selectRegion && {
          preferCurrentTab: false,
          selfBrowserSurface: 'include'
        })
      };

      this.stream = await navigator.mediaDevices.getDisplayMedia(displayMediaOptions);

      if (region && this.stream) {
        this.stream = await this.cropStreamToRegion(this.stream, region);
      }

      // Handle stream ending (user stops sharing)
      this.stream.getVideoTracks()[0].addEventListener('ended', () => {
        console.log('🛑 Screen sharing ended by user');
        if (this.recordingState.isRecording) {
          this.stopRecording();
        }
      });

    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'NotAllowedError') {
          throw new Error('Screen recording permission denied by user');
        } else if (error.name === 'NotSupportedError') {
          throw new Error('Screen recording is not supported in this browser');
        } else {
          throw new Error(`Screen recording failed: ${error.message}`);
        }
      } else {
        throw new Error('Screen recording failed with unknown error');
      }
    }
  }

  /**
   * Stop recording
   */
  stopRecording(): void {
    if (!this.recordingState.isRecording || !this.mediaRecorder) {
      console.warn('No active recording to stop');
      return;
    }

    try {
      this.mediaRecorder.stop();
      this.stopProgressTracking();

      if (this.autoStopTimeout) {
        clearTimeout(this.autoStopTimeout);
        this.autoStopTimeout = null;
      }

      console.log('🛑 Recording stopped');
    } catch (error) {
      this.handleError(error as Error);
    }
  }

  /**
   * Cancel recording
   */
  cancelRecording(): void {
    if (!this.recordingState.isRecording) {
      return;
    }

    try {
      if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.stop();
      }
      
      this.cleanup();
      this.recordingState = {
        isRecording: false,
        isPaused: false,
        startTime: null,
        duration: 0,
        progress: 0
      };
      
      this.notifyStateChange();
      console.log('❌ Recording cancelled');
    } catch (error) {
      this.handleError(error as Error);
    }
  }

  /**
   * Get current recording state
   */
  getRecordingState(): RecordingState {
    return { ...this.recordingState };
  }

  /**
   * Handle recording completion
   */
  private handleRecordingStop(mimeType: string): void {
    try {
      if (this.chunks.length === 0) {
        throw new Error('No recorded data available');
      }

      const blob = new Blob(this.chunks, { type: mimeType });
      const downloadUrl = URL.createObjectURL(blob);
      
      const result: RecordingResult = {
        blob,
        duration: this.recordingState.duration,
        size: blob.size,
        format: mimeType,
        downloadUrl
      };

      this.cleanup();
      this.recordingState.isRecording = false;
      this.recordingState.isPaused = false;
      this.notifyStateChange();

      if (this.onRecordingComplete) {
        this.onRecordingComplete(result);
      }

      console.log(`✅ Recording completed: ${(blob.size / 1024 / 1024).toFixed(2)}MB, ${this.recordingState.duration}ms`);
    } catch (error) {
      this.handleError(error as Error);
    }
  }

  /**
   * Start progress tracking
   */
  private startProgressTracking(maxDuration?: number): void {
    this.progressInterval = setInterval(() => {
      if (!this.recordingState.startTime) return;

      const elapsed = Date.now() - this.recordingState.startTime;
      this.recordingState.duration = elapsed;

      if (maxDuration && maxDuration > 0) {
        this.recordingState.progress = Math.min(elapsed / maxDuration, 1);
      } else {
        this.recordingState.progress = 0;
      }

      this.notifyStateChange();
    }, 100);
  }

  /**
   * Stop progress tracking
   */
  private stopProgressTracking(): void {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }

  /**
   * Cleanup resources
   */
  private cleanup(): void {
    this.stopProgressTracking();

    if (this.autoStopTimeout) {
      clearTimeout(this.autoStopTimeout);
      this.autoStopTimeout = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    this.mediaRecorder = null;
    this.chunks = [];
  }

  /**
   * Handle errors
   */
  private handleError(error: Error): void {
    console.error('🚨 VideoRecorder error:', error);
    this.cleanup();
    this.recordingState.isRecording = false;
    this.recordingState.isPaused = false;
    this.notifyStateChange();

    if (this.onError) {
      this.onError(error);
    }
  }

  /**
   * Notify state change
   */
  private notifyStateChange(): void {
    if (this.onStateChange) {
      this.onStateChange({ ...this.recordingState });
    }
  }

  /**
   * Crop video stream to specified region using Canvas API
   */
  private async cropStreamToRegion(originalStream: MediaStream, region: RecordingRegion): Promise<MediaStream> {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      throw new Error('Failed to get canvas context for region cropping');
    }

    canvas.width = region.width;
    canvas.height = region.height;
    video.srcObject = originalStream;
    video.muted = true;
    
    return new Promise((resolve, reject) => {
      video.addEventListener('loadedmetadata', () => {
        video.play();
        
        const aspectRatio = video.videoWidth / video.videoHeight;
        const screenAspectRatio = window.screen.width / window.screen.height;
        const viewportAspectRatio = window.innerWidth / window.innerHeight;
        
        let scaleX, scaleY, offsetX = 0, offsetY = 0;
        
        const isFullScreen = Math.abs(aspectRatio - screenAspectRatio) < 0.1;
        const isBrowserWindow = Math.abs(aspectRatio - viewportAspectRatio) < 0.1;
        
        if (isFullScreen) {
          scaleX = video.videoWidth / window.screen.width;
          scaleY = video.videoHeight / window.screen.height;
        } else if (isBrowserWindow) {
          scaleX = video.videoWidth / window.innerWidth;
          scaleY = video.videoHeight / window.innerHeight;
          offsetX = window.screenX || window.screenLeft || 0;
          offsetY = window.screenY || window.screenTop || 0;
        } else {
          scaleX = video.videoWidth / window.innerWidth;
          scaleY = video.videoHeight / window.innerHeight;
        }
        
        const adjustedRegion = {
          x: (region.x - offsetX) * scaleX,
          y: (region.y - offsetY) * scaleY,
          width: region.width * scaleX,
          height: region.height * scaleY
        };
        
        const drawFrame = () => {
          if (video.videoWidth > 0 && video.videoHeight > 0) {
            const clampedRegion = {
              x: Math.max(0, Math.min(adjustedRegion.x, video.videoWidth - 1)),
              y: Math.max(0, Math.min(adjustedRegion.y, video.videoHeight - 1)),
              width: Math.min(adjustedRegion.width, video.videoWidth - Math.max(0, adjustedRegion.x)),
              height: Math.min(adjustedRegion.height, video.videoHeight - Math.max(0, adjustedRegion.y))
            };
            
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(
              video,
              clampedRegion.x, clampedRegion.y, clampedRegion.width, clampedRegion.height,
              0, 0, canvas.width, canvas.height
            );
          }
          if (!video.ended && !video.paused) {
            requestAnimationFrame(drawFrame);
          }
        };
        
        drawFrame();
        
        const croppedStream = canvas.captureStream(30);
        const audioTracks = originalStream.getAudioTracks();
        audioTracks.forEach(track => croppedStream.addTrack(track));
        
        resolve(croppedStream);
      });
      
      video.addEventListener('error', (error) => {
        reject(new Error('Failed to load video for region cropping'));
      });
    });
  }

  /**
   * Download the recorded video
   */
  static downloadVideo(result: RecordingResult, filename?: string): void {
    const extension = result.format.includes('webm') ? 'webm' : 'mp4';
    const defaultFilename = `mapbox-earth-${new Date().toISOString().slice(0, 10)}.${extension}`;
    
    const a = document.createElement('a');
    a.href = result.downloadUrl;
    a.download = filename || defaultFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    console.log(`💾 Video download triggered: ${filename || defaultFilename}`);
  }

  /**
   * Cleanup and destroy the recorder
   */
  destroy(): void {
    if (this.recordingState.isRecording) {
      this.cancelRecording();
    }
    this.cleanup();
    this.canvas = null;
    this.onStateChange = undefined;
    this.onRecordingComplete = undefined;
    this.onError = undefined;
  }
}

/**
 * Create a video recorder for a Mapbox canvas
 */
export function createMapboxVideoRecorder(
  map: mapboxgl.Map,
  options: {
    onStateChange?: (state: RecordingState) => void;
    onRecordingComplete?: (result: RecordingResult) => void;
    onError?: (error: Error) => void;
  } = {}
): VideoRecorder | null {
  const canvas = map.getCanvas();
  if (!canvas) {
    console.error('Unable to get canvas from Mapbox map');
    return null;
  }

  return new VideoRecorder(canvas, options);
}

/**
 * Create a screen recorder (doesn't require canvas)
 */
export function createScreenRecorder(
  options: {
    onStateChange?: (state: RecordingState) => void;
    onRecordingComplete?: (result: RecordingResult) => void;
    onError?: (error: Error) => void;
  } = {}
): VideoRecorder {
  const dummyCanvas = document.createElement('canvas');
  return new VideoRecorder(dummyCanvas, options);
}

/**
 * Quick recording function for Earth zoom animations
 */
export async function recordEarthZoom(
  map: mapboxgl.Map,
  animationPromise: Promise<void>,
  options: RecordingOptions & {
    filename?: string;
    autoDownload?: boolean;
  } = {}
): Promise<RecordingResult> {
  return new Promise((resolve, reject) => {
    const recorder = options.mode === 'screen' 
      ? createScreenRecorder({
          onRecordingComplete: (result) => {
            if (options.autoDownload !== false) {
              VideoRecorder.downloadVideo(result, options.filename);
            }
            resolve(result);
          },
          onError: reject
        })
      : createMapboxVideoRecorder(map, {
          onRecordingComplete: (result) => {
            if (options.autoDownload !== false) {
              VideoRecorder.downloadVideo(result, options.filename);
            }
            resolve(result);
          },
          onError: reject
        });

    if (!recorder) {
      reject(new Error('Failed to create video recorder'));
      return;
    }

    recorder.startRecording(options)
      .then(() => animationPromise)
      .then(() => recorder.stopRecording())
      .catch((error) => {
        recorder.cancelRecording();
        reject(error);
      });
  });
}