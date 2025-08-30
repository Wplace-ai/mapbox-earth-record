/**
 * Video Recorder for Earth Zoom Recorder
 * Handles canvas and screen recording using MediaRecorder API
 */

// Recording modes
const RecordingMode = {
    CANVAS: 'canvas',
    SCREEN: 'screen'
};

// Recording result interface
class RecordingResult {
    constructor(blob, duration, size, format, downloadUrl) {
        this.blob = blob;
        this.duration = duration; // in milliseconds
        this.size = size; // in bytes
        this.format = format;
        this.downloadUrl = downloadUrl;
        this.timestamp = Date.now();
    }
}

// Recording options interface
class RecordingOptions {
    constructor(options = {}) {
        this.mode = options.mode || RecordingMode.CANVAS;
        this.duration = options.duration || 0; // 0 = manual stop
        this.videoBitsPerSecond = options.videoBitsPerSecond || 2500000;
        this.frameRate = options.frameRate || 30;
        this.mimeType = options.mimeType || 'video/webm;codecs=vp9';
        this.includeAudio = options.includeAudio || false;
        this.region = options.region || null;
        this.selectRegion = options.selectRegion || false;
    }
}

// Recording region interface
class RecordingRegion {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }
}

/**
 * Base Video Recorder Class
 */
class VideoRecorder {
    constructor(onRecordingComplete = null, onError = null) {
        this.mediaRecorder = null;
        this.stream = null;
        this.chunks = [];
        this.startTime = null;
        this.stopTime = null;
        this.options = null;
        
        // Callbacks
        this.onRecordingComplete = onRecordingComplete;
        this.onError = onError;
        
        // Bind methods
        this.handleDataAvailable = this.handleDataAvailable.bind(this);
        this.handleStop = this.handleStop.bind(this);
        this.handleError = this.handleError.bind(this);
    }
    
    /**
     * Check if recording is supported
     */
    static isSupported(mode) {
        if (!navigator.mediaDevices || !window.MediaRecorder) {
            return false;
        }
        
        if (mode === RecordingMode.SCREEN) {
            return 'getDisplayMedia' in navigator.mediaDevices;
        }
        
        if (mode === RecordingMode.CANVAS) {
            return 'captureStream' in HTMLCanvasElement.prototype;
        }
        
        return false;
    }
    
    /**
     * Get available mime types
     */
    static getSupportedMimeTypes() {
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
     * Get the best supported mime type
     */
    static getBestMimeType() {
        const supported = VideoRecorder.getSupportedMimeTypes();
        return supported.length > 0 ? supported[0] : 'video/webm';
    }
    
    /**
     * Start recording
     */
    async startRecording(options) {
        try {
            this.options = new RecordingOptions(options);
            
            // Get media stream based on mode
            this.stream = await this.getMediaStream(this.options);
            
            if (!this.stream) {
                throw new Error('Failed to get media stream');
            }
            
            // Ensure mime type is supported
            if (!MediaRecorder.isTypeSupported(this.options.mimeType)) {
                this.options.mimeType = VideoRecorder.getBestMimeType();
                console.warn(`Fallback to supported mime type: ${this.options.mimeType}`);
            }
            
            // Create MediaRecorder
            const mediaRecorderOptions = {
                mimeType: this.options.mimeType,
                videoBitsPerSecond: this.options.videoBitsPerSecond
            };
            
            this.mediaRecorder = new MediaRecorder(this.stream, mediaRecorderOptions);
            
            // Set up event listeners
            this.mediaRecorder.addEventListener('dataavailable', this.handleDataAvailable);
            this.mediaRecorder.addEventListener('stop', this.handleStop);
            this.mediaRecorder.addEventListener('error', this.handleError);
            
            // Clear previous chunks
            this.chunks = [];
            
            // Start recording
            this.startTime = Date.now();
            this.mediaRecorder.start();
            
            console.log(`🎥 Recording started (${this.options.mode} mode)`);
            
            // Auto-stop if duration is specified
            if (this.options.duration > 0) {
                setTimeout(() => {
                    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
                        this.stopRecording();
                    }
                }, this.options.duration);
            }
            
        } catch (error) {
            console.error('Failed to start recording:', error);
            this.handleError(error);
        }
    }
    
    /**
     * Stop recording
     */
    stopRecording() {
        if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
            this.stopTime = Date.now();
            this.mediaRecorder.stop();
            console.log('⏹️ Recording stopped');
        }
    }
    
    /**
     * Check if currently recording
     */
    isRecording() {
        return this.mediaRecorder && this.mediaRecorder.state === 'recording';
    }
    
    /**
     * Get media stream (to be implemented by subclasses)
     */
    async getMediaStream(options) {
        throw new Error('getMediaStream must be implemented by subclass');
    }
    
    /**
     * Handle data available event
     */
    handleDataAvailable(event) {
        if (event.data && event.data.size > 0) {
            this.chunks.push(event.data);
        }
    }
    
    /**
     * Handle stop event
     */
    handleStop() {
        try {
            const duration = this.stopTime - this.startTime;
            const blob = new Blob(this.chunks, { type: this.options.mimeType });
            const downloadUrl = URL.createObjectURL(blob);
            
            const result = new RecordingResult(
                blob,
                duration,
                blob.size,
                this.options.mimeType,
                downloadUrl
            );
            
            console.log(`✅ Recording completed: ${(duration / 1000).toFixed(1)}s, ${(blob.size / 1024 / 1024).toFixed(1)}MB`);
            
            if (this.onRecordingComplete) {
                this.onRecordingComplete(result);
            }
            
            // Cleanup
            this.cleanup();
            
        } catch (error) {
            console.error('Error processing recording:', error);
            this.handleError(error);
        }
    }
    
    /**
     * Handle error event
     */
    handleError(error) {
        console.error('Recording error:', error);
        
        if (this.onError) {
            this.onError(error);
        }
        
        this.cleanup();
    }
    
    /**
     * Cleanup resources
     */
    cleanup() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        
        if (this.mediaRecorder) {
            this.mediaRecorder.removeEventListener('dataavailable', this.handleDataAvailable);
            this.mediaRecorder.removeEventListener('stop', this.handleStop);
            this.mediaRecorder.removeEventListener('error', this.handleError);
            this.mediaRecorder = null;
        }
        
        this.chunks = [];
        this.startTime = null;
        this.stopTime = null;
    }
    
    /**
     * Destroy the recorder
     */
    destroy() {
        if (this.isRecording()) {
            this.stopRecording();
        }
        this.cleanup();
    }
}

/**
 * Canvas Video Recorder
 */
class CanvasVideoRecorder extends VideoRecorder {
    constructor(canvas, onRecordingComplete = null, onError = null) {
        super(onRecordingComplete, onError);
        this.canvas = canvas;
    }
    
    async getMediaStream(options) {
        if (!this.canvas || !this.canvas.captureStream) {
            throw new Error('Canvas capture not supported');
        }
        
        return this.canvas.captureStream(options.frameRate);
    }
}

/**
 * Screen Video Recorder
 */
class ScreenVideoRecorder extends VideoRecorder {
    constructor(onRecordingComplete = null, onError = null) {
        super(onRecordingComplete, onError);
        this.canvas = null;
        this.canvasContext = null;
        this.sourceVideo = null;
        this.animationFrame = null;
    }
    
    async getMediaStream(options) {
        if (!navigator.mediaDevices.getDisplayMedia) {
            throw new Error('Screen capture not supported');
        }
        
        const constraints = {
            video: {
                frameRate: options.frameRate,
                mediaSource: 'screen'
            },
            audio: options.includeAudio
        };
        
        // Get the display media stream
        const originalStream = await navigator.mediaDevices.getDisplayMedia(constraints);
        
        // If region recording is enabled, create a canvas to crop the stream
        if (options.region && options.region.width && options.region.height) {
            return this.createRegionStream(originalStream, options.region, options.frameRate);
        }
        
        return originalStream;
    }
    
    createRegionStream(sourceStream, region, frameRate = 30) {
        // Create canvas for cropping
        this.canvas = document.createElement('canvas');
        this.canvas.width = region.width;
        this.canvas.height = region.height;
        this.canvasContext = this.canvas.getContext('2d');
        
        // Create video element to play the source stream
        this.sourceVideo = document.createElement('video');
        this.sourceVideo.srcObject = sourceStream;
        this.sourceVideo.play();
        
        // Function to draw the cropped region
        const drawFrame = () => {
            if (this.sourceVideo && this.sourceVideo.readyState >= 2) {
                // Clear canvas
                this.canvasContext.clearRect(0, 0, this.canvas.width, this.canvas.height);
                
                // Draw cropped portion of the video
                this.canvasContext.drawImage(
                    this.sourceVideo,
                    region.x, region.y, region.width, region.height, // Source rectangle
                    0, 0, region.width, region.height // Destination rectangle
                );
            }
            
            // Continue animation as long as we have a valid canvas and context
            if (this.canvas && this.canvasContext) {
                this.animationFrame = requestAnimationFrame(drawFrame);
            }
        };
        
        // Start drawing frames
        this.sourceVideo.addEventListener('loadedmetadata', () => {
            drawFrame();
        });
        
        // Return canvas stream
        const canvasStream = this.canvas.captureStream(frameRate);
        
        // Add audio track from original stream if available
        const audioTracks = sourceStream.getAudioTracks();
        if (audioTracks.length > 0) {
            canvasStream.addTrack(audioTracks[0]);
        }
        
        return canvasStream;
    }
    
    stopRecording() {
        // Clean up animation frame first
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
        
        // Stop parent recording first
        const result = super.stopRecording();
        
        // Clean up video element
        if (this.sourceVideo) {
            this.sourceVideo.pause();
            if (this.sourceVideo.srcObject) {
                // Stop all tracks in the source stream
                const tracks = this.sourceVideo.srcObject.getTracks();
                tracks.forEach(track => track.stop());
            }
            this.sourceVideo.srcObject = null;
            this.sourceVideo = null;
        }
        
        // Clean up canvas
        if (this.canvas) {
            this.canvas = null;
            this.canvasContext = null;
        }
        
        return result;
    }
}

/**
 * Mapbox Canvas Recorder
 */
class MapboxVideoRecorder extends CanvasVideoRecorder {
    constructor(map, onRecordingComplete = null, onError = null) {
        const canvas = map.getCanvas();
        super(canvas, onRecordingComplete, onError);
        this.map = map;
    }
    
    async startRecording(options) {
        // Ensure map is loaded before recording
        if (!this.map.loaded()) {
            await new Promise((resolve) => {
                this.map.once('load', resolve);
            });
        }
        
        // Trigger a repaint to ensure canvas is up to date
        this.map.triggerRepaint();
        
        return super.startRecording(options);
    }
}

/**
 * Factory functions
 */
function createMapboxVideoRecorder(map, callbacks = {}) {
    if (!map) {
        console.error('Map instance is required');
        return null;
    }
    
    if (!VideoRecorder.isSupported(RecordingMode.CANVAS)) {
        console.error('Canvas recording not supported');
        return null;
    }
    
    return new MapboxVideoRecorder(
        map,
        callbacks.onRecordingComplete,
        callbacks.onError
    );
}

function createScreenRecorder(callbacks = {}) {
    if (!VideoRecorder.isSupported(RecordingMode.SCREEN)) {
        console.error('Screen recording not supported');
        return null;
    }
    
    return new ScreenVideoRecorder(
        callbacks.onRecordingComplete,
        callbacks.onError
    );
}

function createCanvasRecorder(canvas, callbacks = {}) {
    if (!canvas) {
        console.error('Canvas element is required');
        return null;
    }
    
    if (!VideoRecorder.isSupported(RecordingMode.CANVAS)) {
        console.error('Canvas recording not supported');
        return null;
    }
    
    return new CanvasVideoRecorder(
        canvas,
        callbacks.onRecordingComplete,
        callbacks.onError
    );
}

/**
 * Utility functions
 */
function downloadRecording(result, filename = null) {
    if (!result || !result.downloadUrl) {
        console.error('Invalid recording result');
        return;
    }
    
    const defaultFilename = `mapbox-earth-${Date.now()}.webm`;
    const a = document.createElement('a');
    a.href = result.downloadUrl;
    a.download = filename || defaultFilename;
    a.style.display = 'none';
    
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function formatDuration(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    if (minutes > 0) {
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    } else {
        return `${remainingSeconds}s`;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        VideoRecorder,
        CanvasVideoRecorder,
        ScreenVideoRecorder,
        MapboxVideoRecorder,
        RecordingResult,
        RecordingOptions,
        RecordingRegion,
        RecordingMode,
        createMapboxVideoRecorder,
        createScreenRecorder,
        createCanvasRecorder,
        downloadRecording,
        formatFileSize,
        formatDuration
    };
}