'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import { EarthZoomRecorder } from './earth-zoom-recorder';
import { ZoomAnimationManager } from '@/lib/animation/zoom-animation-manager';

interface MapStudioProps {
  className?: string;
}

export function MapStudio({ className }: MapStudioProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [zoomAnimationManager, setZoomAnimationManager] = useState<ZoomAnimationManager | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Initialize map
  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    // Check for Mapbox token
    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!token) {
      setError('Mapbox access token not found. Please add NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN to your environment variables.');
      return;
    }

    try {
      mapboxgl.accessToken = token;

      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/satellite-streets-v12',
        center: [0, 20],
        zoom: 2,
        pitch: 0,
        bearing: 0,
        attributionControl: false
      });

      // Disable map interactions that might interfere with recording
      map.current.dragRotate.disable();
      map.current.touchZoomRotate.disableRotation();

      map.current.on('load', () => {
        if (map.current) {
          setMapLoaded(true);
          setZoomAnimationManager(new ZoomAnimationManager(map.current));
          console.log('🌍 Map loaded successfully');
          
          // Check if containers exist after map loads
          setTimeout(() => {
            const buttonContainer = document.getElementById('earth-zoom-recorder-button');
            const panelContainer = document.getElementById('earth-zoom-recorder-panel');
            console.log('🎯 Container check:', { 
              buttonContainer: !!buttonContainer, 
              panelContainer: !!panelContainer 
            });
          }, 100);
        }
      });

      map.current.on('error', (e) => {
        console.error('Map error:', e);
        setError('Failed to load map. Please check your internet connection and Mapbox token.');
      });

    } catch (err) {
      console.error('Failed to initialize map:', err);
      setError('Failed to initialize map. Please refresh the page.');
    }

    // Cleanup
    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
      if (zoomAnimationManager) {
        zoomAnimationManager.destroy();
      }
    };
  }, []);

  // Error display
  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
        <div className="text-center p-8">
          <h2 className="text-xl font-bold mb-4">Map Loading Error</h2>
          <p className="text-gray-300 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-screen ${className}`}>
      {/* Map Container */}
      <div 
        ref={mapContainer} 
        className="mapbox-earth-recorder w-full h-full"
      />

      {/* Loading Overlay */}
      {!mapLoaded && (
        <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mb-4 mx-auto"></div>
            <p>Loading Earth...</p>
          </div>
        </div>
      )}

      {/* Earth Zoom Recorder - Direct Rendering */}
      {mapLoaded && map.current && zoomAnimationManager && (
        <div className="fixed top-4 left-4 z-50">
          <EarthZoomRecorder 
            map={map.current}
            pins={[]} // No pins needed for this simplified version
            zoomAnimationManager={zoomAnimationManager}
          />
        </div>
      )}

      {/* Instructions Overlay */}
      <div className="absolute bottom-4 right-4 bg-black/70 text-white p-4 rounded-lg max-w-sm">
        <h3 className="font-semibold mb-2">🎬 How to Record</h3>
        <ul className="text-sm space-y-1">
          <li>• Click the recorder button in the top-left</li>
          <li>• Choose your recording mode and settings</li>
          <li>• Press record and navigate the Earth</li>
          <li>• Stop recording to save your video</li>
        </ul>
      </div>

      {/* Mapbox Attribution */}
      <div className="absolute bottom-2 right-2 text-xs text-white/70">
        <a 
          href="https://www.mapbox.com/" 
          target="_blank" 
          rel="noopener noreferrer"
          className="hover:text-white"
        >
          © Mapbox
        </a>
      </div>
    </div>
  );
}