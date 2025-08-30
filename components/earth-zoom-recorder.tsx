'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { 
  VideoRecorder, 
  RecordingResult, 
  RecordingOptions, 
  RecordingMode, 
  RecordingRegion, 
  createMapboxVideoRecorder, 
  createScreenRecorder 
} from '@/lib/video-recorder';
import { ZoomAnimationManager, ZoomTarget, DEFAULT_ZOOM_CONFIGS } from '@/lib/animation/zoom-animation-manager';
import { BUILTIN_PRESETS, AnimationPreset, WorldTourStop } from '@/lib/presets';
import { RegionSelector } from './region-selector';
import { 
  Video, 
  Play, 
  Square, 
  Globe, 
  Camera, 
  Settings,
  Download,
  Sparkles,
  Monitor,
  Volume2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface EarthZoomRecorderProps {
  map: mapboxgl.Map | null;
  pins: any[]; // Simplified pins interface
  zoomAnimationManager: ZoomAnimationManager | null;
  className?: string;
  disabled?: boolean;
}

type EarthZoomMode = 'manual' | 'world-tour' | 'custom-path';

export function EarthZoomRecorder({ 
  map, 
  pins, 
  zoomAnimationManager, 
  className, 
  disabled = false 
}: EarthZoomRecorderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [recordingMode, setRecordingMode] = useState<EarthZoomMode>('manual');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingResult, setRecordingResult] = useState<RecordingResult | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<AnimationPreset>(BUILTIN_PRESETS[0]);
  const [isCreatingTour, setIsCreatingTour] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Recording settings
  const [videoRecordingMode, setVideoRecordingMode] = useState<RecordingMode>('canvas');
  const [includeAudio, setIncludeAudio] = useState<boolean>(false);
  const [duration, setDuration] = useState<number>(10000);
  const [quality, setQuality] = useState<'low' | 'medium' | 'high'>('medium');
  const [frameRate, setFrameRate] = useState<number>(30);
  const [canvasSupported, setCanvasSupported] = useState(true);
  const [screenSupported, setScreenSupported] = useState(true);
  
  // Region recording settings
  const [useRegionCapture, setUseRegionCapture] = useState(false);
  const [recordingRegion, setRecordingRegion] = useState<RecordingRegion>({
    x: typeof window !== 'undefined' ? window.screen.width * 0.25 : 0,
    y: typeof window !== 'undefined' ? window.screen.height * 0.25 : 0,
    width: typeof window !== 'undefined' ? window.screen.width * 0.5 : 800,
    height: typeof window !== 'undefined' ? window.screen.height * 0.5 : 600
  });
  const [showRegionSelector, setShowRegionSelector] = useState(false);
  
  const recorderRef = useRef<VideoRecorder | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Check browser support and set mounted state
  useEffect(() => {
    setIsMounted(true);
    
    const canvas = VideoRecorder.isSupported('canvas');
    const screen = VideoRecorder.isSupported('screen');
    
    setCanvasSupported(canvas);
    setScreenSupported(screen);
    
    if (!canvas && screen) {
      setVideoRecordingMode('screen');
    }
  }, []);

  // Clean up recorder when component unmounts
  useEffect(() => {
    return () => {
      if (recorderRef.current) {
        recorderRef.current.destroy();
        recorderRef.current = null;
      }
    };
  }, []);

  const getOrCreateRecorder = (): VideoRecorder | null => {
    if (!recorderRef.current) {
      let recorder: VideoRecorder;

      if (videoRecordingMode === 'screen') {
        recorder = createScreenRecorder({
          onRecordingComplete: (result) => {
            setRecordingResult(result);
            setIsRecording(false);
            cleanupRecorder();
            setTimeout(() => {
              scrollContainerRef.current?.scrollTo({
                top: scrollContainerRef.current.scrollHeight,
                behavior: 'smooth'
              });
            }, 100);
          },
          onError: (error) => {
            setError(error.message);
            setIsRecording(false);
            cleanupRecorder();
          }
        });
      } else {
        if (!map) return null;
        
        const mapboxRecorder = createMapboxVideoRecorder(map, {
          onRecordingComplete: (result) => {
            setRecordingResult(result);
            setIsRecording(false);
            cleanupRecorder();
            setTimeout(() => {
              scrollContainerRef.current?.scrollTo({
                top: scrollContainerRef.current.scrollHeight,
                behavior: 'smooth'
              });
            }, 100);
          },
          onError: (error) => {
            setError(error.message);
            setIsRecording(false);
            cleanupRecorder();
          }
        });

        if (!mapboxRecorder) return null;
        recorder = mapboxRecorder;
      }

      recorderRef.current = recorder;
    }

    return recorderRef.current;
  };

  const cleanupRecorder = () => {
    if (recorderRef.current) {
      console.log('🧹 Cleaning up VideoRecorder');
      recorderRef.current.destroy();
      recorderRef.current = null;
    }
  };

  const getQualityBitrate = (): number => {
    switch (quality) {
      case 'low': return 1000000;
      case 'medium': return 2500000;
      case 'high': return 5000000;
      default: return 2500000;
    }
  };

  const getRecordingOptions = (): RecordingOptions => ({
    mode: videoRecordingMode,
    duration: duration > 0 ? duration : undefined,
    videoBitsPerSecond: getQualityBitrate(),
    frameRate,
    mimeType: 'video/webm;codecs=vp9',
    includeAudio: videoRecordingMode === 'screen' ? includeAudio : false,
    region: videoRecordingMode === 'screen' && useRegionCapture ? recordingRegion : undefined,
    selectRegion: videoRecordingMode === 'screen' && useRegionCapture
  });

  const startManualRecording = async () => {
    const recorder = getOrCreateRecorder();
    if (!recorder) {
      setError('Video recorder not available');
      return;
    }

    try {
      setIsRecording(true);
      setError(null);
      
      await recorder.startRecording(getRecordingOptions());
    } catch (error) {
      setError((error as Error).message);
      setIsRecording(false);
    }
  };

  const stopManualRecording = () => {
    const recorder = getOrCreateRecorder();
    if (!recorder) return;
    
    recorder.stopRecording();
  };

  const recordWorldTour = async () => {
    if (!map || !zoomAnimationManager || !selectedPreset.stops.length) {
      setError('World tour preset is required');
      return;
    }

    const recorder = getOrCreateRecorder();
    if (!recorder) {
      setError('Video recorder not available');
      return;
    }

    try {
      setIsRecording(true);
      setIsCreatingTour(true);
      setError(null);

      const animationPromise = createWorldTourSequence(selectedPreset.stops);
      
      const tourOptions = {
        ...getRecordingOptions(),
        videoBitsPerSecond: Math.max(getQualityBitrate(), 3000000)
      };
      await recorder.startRecording(tourOptions);

      await animationPromise;
      recorder.stopRecording();
    } catch (error) {
      setError((error as Error).message);
      setIsRecording(false);
    } finally {
      setIsCreatingTour(false);
    }
  };

  const createWorldTourSequence = async (stops: WorldTourStop[]): Promise<void> => {
    if (!map || !zoomAnimationManager) return;

    // Start from global view
    await new Promise<void>((resolve) => {
      map.flyTo({
        center: [0, 20],
        zoom: 1.5,
        duration: 2000,
        essential: true
      });
      
      setTimeout(resolve, 2500);
    });

    // Visit each stop
    for (let i = 0; i < stops.length; i++) {
      const stop = stops[i];
      
      const zoomTarget: ZoomTarget = {
        coordinates: stop.coordinates,
        zoom: stop.zoom,
        config: {
          ...DEFAULT_ZOOM_CONFIGS.WORLD_TOUR,
          duration: 3000
        },
        onComplete: () => {
          console.log(`Reached ${stop.name}`);
        },
        onError: (error) => {
          console.error(`World tour animation error at ${stop.name}:`, error);
        }
      };

      await zoomAnimationManager.animateToTarget(zoomTarget);
      await new Promise(resolve => setTimeout(resolve, stop.duration * 1000));
    }

    // Return to global view
    await new Promise<void>((resolve) => {
      map.flyTo({
        center: [0, 20],
        zoom: 1.5,
        duration: 3000,
        essential: true
      });
      
      setTimeout(resolve, 3500);
    });
  };

  const updateRegion = (field: keyof RecordingRegion, value: number) => {
    setRecordingRegion(prev => ({
      ...prev,
      [field]: Math.max(0, value)
    }));
  };

  const handleRegionSelect = () => {
    setShowRegionSelector(true);
  };

  const handleRegionConfirm = (region: RecordingRegion) => {
    setRecordingRegion(region);
    setShowRegionSelector(false);
  };

  const handleRegionCancel = () => {
    setShowRegionSelector(false);
  };

  const renderRecordingSettings = () => (
    <div className="border rounded-lg p-3 space-y-3 bg-muted/30">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Recording Settings</span>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          {videoRecordingMode === 'canvas' ? (
            <>
              <Video className="h-3 w-3" />
              Canvas
            </>
          ) : (
            <>
              <Monitor className="h-3 w-3" />
              Screen
              {includeAudio && <Volume2 className="h-3 w-3 ml-1" />}
            </>
          )}
        </div>
      </div>

      {/* Video Recording Mode */}
      <div>
        <label className="text-xs font-medium mb-1 block">Capture Mode</label>
        <div className="flex gap-1">
          <Button
            variant={videoRecordingMode === 'canvas' ? "default" : "outline"}
            size="sm"
            onClick={() => setVideoRecordingMode('canvas')}
            disabled={!canvasSupported}
            className="flex-1 text-xs h-7"
          >
            <Video className="h-3 w-3 mr-1" />
            Canvas
          </Button>
          <Button
            variant={videoRecordingMode === 'screen' ? "default" : "outline"}
            size="sm"
            onClick={() => setVideoRecordingMode('screen')}
            disabled={!screenSupported}
            className="flex-1 text-xs h-7"
          >
            <Monitor className="h-3 w-3 mr-1" />
            Screen
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {videoRecordingMode === 'canvas' 
            ? "Map only (higher quality, no popups)"
            : "Full screen (captures popup videos)"
          }
        </p>
      </div>

      {/* Audio Option for Screen Recording */}
      {videoRecordingMode === 'screen' && (
        <div>
          <label className="text-xs font-medium mb-1 block">Audio</label>
          <Button
            variant={includeAudio ? "default" : "outline"}
            size="sm"
            onClick={() => setIncludeAudio(!includeAudio)}
            className="w-full text-xs h-7"
          >
            <Volume2 className="h-3 w-3 mr-1" />
            {includeAudio ? 'Include Audio' : 'Video Only'}
          </Button>
        </div>
      )}

      {/* Region Capture for Screen Recording */}
      {videoRecordingMode === 'screen' && (
        <div className="space-y-2">
          <label className="text-xs font-medium mb-1 block">Capture Area</label>
          <Button
            variant={useRegionCapture ? "default" : "outline"}
            size="sm"
            onClick={() => setUseRegionCapture(!useRegionCapture)}
            className="w-full text-xs h-7"
          >
            <Settings className="h-3 w-3 mr-1" />
            {useRegionCapture ? 'Region Mode' : 'Full Screen'}
          </Button>
          
          {useRegionCapture && (
            <div className="p-2 border rounded space-y-2 bg-muted/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Recording Region</span>
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleRegionSelect}
                  className="text-xs h-6 px-2"
                >
                  <Settings className="h-3 w-3 mr-1" />
                  Select Area
                </Button>
              </div>
              
              <div className="grid grid-cols-2 gap-1 text-xs">
                <div>
                  <label className="text-xs opacity-70">X Position</label>
                  <input
                    type="number"
                    value={Math.round(recordingRegion.x)}
                    onChange={(e) => updateRegion('x', parseInt(e.target.value) || 0)}
                    className="w-full p-1 border rounded text-xs"
                    min="0"
                  />
                </div>
                <div>
                  <label className="text-xs opacity-70">Y Position</label>
                  <input
                    type="number"
                    value={Math.round(recordingRegion.y)}
                    onChange={(e) => updateRegion('y', parseInt(e.target.value) || 0)}
                    className="w-full p-1 border rounded text-xs"
                    min="0"
                  />
                </div>
                <div>
                  <label className="text-xs opacity-70">Width</label>
                  <input
                    type="number"
                    value={Math.round(recordingRegion.width)}
                    onChange={(e) => updateRegion('width', parseInt(e.target.value) || 100)}
                    className="w-full p-1 border rounded text-xs"
                    min="100"
                  />
                </div>
                <div>
                  <label className="text-xs opacity-70">Height</label>
                  <input
                    type="number"
                    value={Math.round(recordingRegion.height)}
                    onChange={(e) => updateRegion('height', parseInt(e.target.value) || 100)}
                    className="w-full p-1 border rounded text-xs"
                    min="100"
                  />
                </div>
              </div>
              
              <div className="text-xs opacity-70 text-center">
                {Math.round(recordingRegion.width)} × {Math.round(recordingRegion.height)} at ({Math.round(recordingRegion.x)}, {Math.round(recordingRegion.y)})
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quality Settings */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs font-medium mb-1 block">Quality</label>
          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value as 'low' | 'medium' | 'high')}
            className="w-full text-xs p-1 border rounded h-7 bg-background"
          >
            <option value="low">Low (1Mbps)</option>
            <option value="medium">Medium (2.5Mbps)</option>
            <option value="high">High (5Mbps)</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">Frame Rate</label>
          <select
            value={frameRate.toString()}
            onChange={(e) => setFrameRate(parseInt(e.target.value))}
            className="w-full text-xs p-1 border rounded h-7 bg-background"
          >
            <option value="24">24 FPS</option>
            <option value="30">30 FPS</option>
            <option value="60">60 FPS</option>
          </select>
        </div>
      </div>

      {/* Duration Settings */}
      <div>
        <label className="text-xs font-medium mb-1 block">Duration</label>
        <div className="flex gap-1">
          {[5000, 10000, 15000, 0].map((d) => (
            <Button
              key={d}
              variant={duration === d ? "default" : "outline"}
              size="sm"
              onClick={() => setDuration(d)}
              className="flex-1 text-xs h-7"
            >
              {d === 0 ? 'Manual' : `${d/1000}s`}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderModeSelector = () => (
    <div className="grid grid-cols-2 gap-2">
      <Button
        variant={recordingMode === 'manual' ? "default" : "outline"}
        size="sm"
        onClick={() => setRecordingMode('manual')}
        className="flex items-center gap-1"
      >
        <Camera className="h-3 w-3" />
        Manual
      </Button>
      
      <Button
        variant={recordingMode === 'world-tour' ? "default" : "outline"}
        size="sm"
        onClick={() => setRecordingMode('world-tour')}
        className="flex items-center gap-1"
      >
        <Globe className="h-3 w-3" />
        Tour
      </Button>
    </div>
  );

  const renderWorldTourSelector = () => (
    <div className="space-y-3">
      <div>
        <label className="text-xs font-medium mb-1 block">Choose Preset</label>
        <select 
          value={selectedPreset.id} 
          onChange={(e) => {
            const preset = BUILTIN_PRESETS.find(p => p.id === e.target.value);
            if (preset) setSelectedPreset(preset);
          }}
          className="w-full text-xs p-1 border rounded h-8 bg-background"
        >
          {BUILTIN_PRESETS.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.name} ({preset.stops.length} stops)
            </option>
          ))}
        </select>
      </div>
      
      <div className="text-xs text-muted-foreground p-2 bg-muted/20 rounded">
        <p className="font-medium">{selectedPreset.description}</p>
        <p className="mt-1">Duration: ~{selectedPreset.duration}s • {selectedPreset.stops.length} stops</p>
      </div>
      
      <Button 
        onClick={recordWorldTour}
        disabled={isRecording || !selectedPreset.stops.length}
        className="w-full"
        size="sm"
      >
        <Play className="h-3 w-3 mr-1" />
        {isCreatingTour ? 'Recording...' : `Start Tour`}
      </Button>
    </div>
  );

  // Don't render until component is mounted on client
  if (!isMounted) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Recorder Button */}
      <Button
        variant="default"
        size="sm"
        className={cn("gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700", className)}
        disabled={disabled || !map}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Sparkles className="h-4 w-4" />
        Earth Zoom Recorder
      </Button>

      {/* Recorder Panel */}
      {isOpen && (
        <div className="bg-background/90 backdrop-blur-sm rounded-lg p-4 shadow-lg w-80 mt-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5" />
              <span className="font-medium">Earth Zoom Recorder</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="h-8 w-8 p-0"
            >
              ×
            </Button>
          </div>

          <div className="space-y-4 max-h-[32rem] overflow-y-auto" ref={scrollContainerRef}>
            {/* Recording Settings */}
            {renderRecordingSettings()}

            {/* Mode Selection */}
            {renderModeSelector()}

            {/* Mode-specific Configuration */}
            {recordingMode === 'manual' && (
              <div className="flex gap-2">
                {!isRecording ? (
                  <Button onClick={startManualRecording} size="sm">
                    <Play className="h-3 w-3 mr-1" />
                    Start Recording
                  </Button>
                ) : (
                  <Button onClick={stopManualRecording} variant="destructive" size="sm">
                    <Square className="h-3 w-3 mr-1" />
                    Stop Recording
                  </Button>
                )}
              </div>
            )}

            {recordingMode === 'world-tour' && renderWorldTourSelector()}

            {/* Error Display */}
            {error && (
              <div className="p-3 bg-destructive/10 text-destructive rounded-lg">
                <p className="text-xs">{error}</p>
              </div>
            )}

            {/* Recording Result */}
            {recordingResult && (
              <div className="space-y-3">
                <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                  <h4 className="font-medium text-green-700 dark:text-green-300 mb-1 text-sm">
                    Recording Complete
                  </h4>
                  <div className="text-xs text-muted-foreground">
                    {(recordingResult.duration / 1000).toFixed(1)}s • {(recordingResult.size / 1024 / 1024).toFixed(1)}MB • {recordingResult.format}
                  </div>
                </div>

                <Button
                  variant="outline"
                  onClick={() => {
                    const a = document.createElement('a');
                    a.href = recordingResult.downloadUrl;
                    a.download = `mapbox-earth-${Date.now()}.webm`;
                    a.click();
                  }}
                  className="w-full"
                  size="sm"
                >
                  <Download className="h-3 w-3 mr-1" />
                  Download
                </Button>
              </div>
            )}

            {/* Instructions */}
            <div className="text-xs text-muted-foreground border-t pt-2 mt-3">
              <strong>Recording Modes:</strong><br />
              • Manual: Free navigation during recording<br />
              • Tour: Automated world tour with preset locations<br />
              <strong>Capture Modes:</strong><br />
              • Canvas: Map only (higher quality)<br />
              • Screen: Full screen (captures everything)
            </div>
          </div>
        </div>
      )}

      {/* Region Selector Modal */}
      <RegionSelector
        isOpen={showRegionSelector}
        onClose={handleRegionCancel}
        onConfirm={handleRegionConfirm}
        initialRegion={recordingRegion}
      />
    </div>
  );
}