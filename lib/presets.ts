/**
 * Animation Presets for Earth Zoom Recorder
 * Defines common animation patterns and locations
 */

import { EasingFunctions, DEFAULT_ZOOM_CONFIGS } from './animation/zoom-animation-manager';

export interface WorldTourStop {
  name: string;
  coordinates: [number, number];
  zoom: number;
  duration: number; // seconds to stay at this location
  description?: string;
}

export interface AnimationPreset {
  id: string;
  name: string;
  description: string;
  thumbnail?: string;
  duration: number; // total duration in seconds
  category: 'world-tour' | 'city-focus' | 'natural-wonders' | 'custom';
  difficulty: 'easy' | 'medium' | 'advanced';
  stops: WorldTourStop[];
}

/**
 * Built-in World Tour Presets
 */
export const BUILTIN_PRESETS: AnimationPreset[] = [
  {
    id: 'classic-world-tour',
    name: 'Classic World Tour',
    description: 'A journey through the world\'s most iconic cities',
    duration: 45,
    category: 'world-tour',
    difficulty: 'easy',
    stops: [
      { name: 'New York', coordinates: [-74.006, 40.7128], zoom: 11, duration: 4 },
      { name: 'London', coordinates: [-0.1276, 51.5074], zoom: 11, duration: 4 },
      { name: 'Paris', coordinates: [2.3522, 48.8566], zoom: 12, duration: 4 },
      { name: 'Tokyo', coordinates: [139.6917, 35.6895], zoom: 11, duration: 4 },
      { name: 'Dubai', coordinates: [55.2708, 25.2048], zoom: 12, duration: 4 },
      { name: 'Sydney', coordinates: [151.2093, -33.8688], zoom: 11, duration: 4 },
      { name: 'São Paulo', coordinates: [-46.6333, -23.5505], zoom: 10, duration: 4 },
      { name: 'Cairo', coordinates: [31.2357, 30.0444], zoom: 11, duration: 4 }
    ]
  },

  {
    id: 'natural-wonders',
    name: 'Natural Wonders',
    description: 'Explore Earth\'s most breathtaking natural formations',
    duration: 50,
    category: 'natural-wonders',
    difficulty: 'medium',
    stops: [
      { name: 'Grand Canyon', coordinates: [-112.1401, 36.0544], zoom: 13, duration: 5 },
      { name: 'Mount Everest', coordinates: [86.9250, 27.9881], zoom: 14, duration: 5 },
      { name: 'Great Barrier Reef', coordinates: [145.7781, -16.2859], zoom: 12, duration: 5 },
      { name: 'Amazon Rainforest', coordinates: [-60.0261, -3.4653], zoom: 10, duration: 5 },
      { name: 'Sahara Desert', coordinates: [13.2543, 23.8059], zoom: 9, duration: 5 },
      { name: 'Victoria Falls', coordinates: [25.8572, -17.9243], zoom: 14, duration: 5 },
      { name: 'Northern Lights (Norway)', coordinates: [23.6816, 68.9722], zoom: 8, duration: 5 },
      { name: 'Maldives', coordinates: [73.2207, 3.2028], zoom: 12, duration: 5 }
    ]
  },

  {
    id: 'space-to-earth',
    name: 'Space to Earth',
    description: 'Journey from the cosmic perspective down to street level',
    duration: 30,
    category: 'city-focus',
    difficulty: 'advanced',
    stops: [
      { name: 'Global View', coordinates: [0, 20], zoom: 1, duration: 3 },
      { name: 'Europe Continent', coordinates: [10, 54], zoom: 3, duration: 3 },
      { name: 'Western Europe', coordinates: [2, 50], zoom: 5, duration: 3 },
      { name: 'France', coordinates: [2.3522, 48.8566], zoom: 7, duration: 3 },
      { name: 'Paris Region', coordinates: [2.3522, 48.8566], zoom: 10, duration: 3 },
      { name: 'Central Paris', coordinates: [2.3522, 48.8566], zoom: 13, duration: 3 },
      { name: 'Eiffel Tower Area', coordinates: [2.2945, 48.8584], zoom: 16, duration: 6 },
      { name: 'Street Level', coordinates: [2.2945, 48.8584], zoom: 18, duration: 6 }
    ]
  },

  {
    id: 'asian-capitals',
    name: 'Asian Capitals',
    description: 'Tour through the bustling capitals of Asia',
    duration: 35,
    category: 'world-tour',
    difficulty: 'easy',
    stops: [
      { name: 'Beijing', coordinates: [116.4074, 39.9042], zoom: 11, duration: 4 },
      { name: 'Seoul', coordinates: [126.9780, 37.5665], zoom: 11, duration: 4 },
      { name: 'Tokyo', coordinates: [139.6917, 35.6895], zoom: 11, duration: 4 },
      { name: 'Bangkok', coordinates: [100.5018, 13.7563], zoom: 11, duration: 4 },
      { name: 'Singapore', coordinates: [103.8198, 1.3521], zoom: 12, duration: 4 },
      { name: 'Kuala Lumpur', coordinates: [101.6869, 3.1390], zoom: 12, duration: 4 },
      { name: 'Jakarta', coordinates: [106.8451, -6.2088], zoom: 11, duration: 4 },
      { name: 'Manila', coordinates: [120.9842, 14.5995], zoom: 11, duration: 4 },
      { name: 'New Delhi', coordinates: [77.1025, 28.7041], zoom: 11, duration: 3 }
    ]
  },

  {
    id: 'mediterranean-coast',
    name: 'Mediterranean Coast',
    description: 'Cruise along the beautiful Mediterranean coastline',
    duration: 40,
    category: 'natural-wonders',
    difficulty: 'medium',
    stops: [
      { name: 'Barcelona', coordinates: [2.1734, 41.3851], zoom: 12, duration: 4 },
      { name: 'Nice', coordinates: [7.2619, 43.7102], zoom: 13, duration: 4 },
      { name: 'Rome', coordinates: [12.4964, 41.9028], zoom: 11, duration: 4 },
      { name: 'Dubrovnik', coordinates: [18.0944, 42.6507], zoom: 14, duration: 4 },
      { name: 'Athens', coordinates: [23.7275, 37.9838], zoom: 12, duration: 4 },
      { name: 'Istanbul', coordinates: [28.9784, 41.0082], zoom: 12, duration: 4 },
      { name: 'Santorini', coordinates: [25.4615, 36.3932], zoom: 14, duration: 5 },
      { name: 'Cyprus', coordinates: [33.4299, 35.1264], zoom: 10, duration: 4 },
      { name: 'Palermo', coordinates: [13.3614, 38.1157], zoom: 12, duration: 4 },
      { name: 'Ibiza', coordinates: [1.4206, 38.9067], zoom: 13, duration: 3 }
    ]
  },

  {
    id: 'modern-skylines',
    name: 'Modern Skylines',
    description: 'Showcase the world\'s most impressive urban skylines',
    duration: 30,
    category: 'city-focus',
    difficulty: 'easy',
    stops: [
      { name: 'Manhattan', coordinates: [-73.9857, 40.7484], zoom: 14, duration: 4 },
      { name: 'Dubai Marina', coordinates: [55.1376, 25.0775], zoom: 15, duration: 4 },
      { name: 'Hong Kong Central', coordinates: [114.1694, 22.3193], zoom: 14, duration: 4 },
      { name: 'Singapore CBD', coordinates: [103.8518, 1.2797], zoom: 15, duration: 4 },
      { name: 'Shanghai Bund', coordinates: [121.4944, 31.2397], zoom: 14, duration: 4 },
      { name: 'London City', coordinates: [-0.0875, 51.5137], zoom: 14, duration: 4 },
      { name: 'Toronto CN Tower', coordinates: [-79.3871, 43.6426], zoom: 15, duration: 3 },
      { name: 'Sydney Harbour', coordinates: [151.2111, -33.8567], zoom: 14, duration: 3 }
    ]
  }
];

/**
 * Get preset by ID
 */
export function getPresetById(id: string): AnimationPreset | undefined {
  return BUILTIN_PRESETS.find(preset => preset.id === id);
}

/**
 * Get presets by category
 */
export function getPresetsByCategory(category: AnimationPreset['category']): AnimationPreset[] {
  return BUILTIN_PRESETS.filter(preset => preset.category === category);
}

/**
 * Get presets by difficulty
 */
export function getPresetsByDifficulty(difficulty: AnimationPreset['difficulty']): AnimationPreset[] {
  return BUILTIN_PRESETS.filter(preset => preset.difficulty === difficulty);
}

/**
 * Convert preset to ZoomTarget array for animation
 */
export function presetToZoomTargets(preset: AnimationPreset) {
  return preset.stops.map((stop, index) => ({
    coordinates: stop.coordinates,
    zoom: stop.zoom,
    config: {
      ...DEFAULT_ZOOM_CONFIGS.WORLD_TOUR,
      duration: stop.duration * 1000 // convert to milliseconds
    },
    onComplete: () => {
      console.log(`Reached ${stop.name}`);
    },
    onError: (error: Error) => {
      console.error(`Failed to reach ${stop.name}:`, error);
    }
  }));
}

/**
 * Create a custom preset
 */
export function createCustomPreset(
  name: string,
  description: string,
  stops: WorldTourStop[]
): AnimationPreset {
  const totalDuration = stops.reduce((sum, stop) => sum + stop.duration, 0);
  
  return {
    id: `custom-${Date.now()}`,
    name,
    description,
    duration: totalDuration,
    category: 'custom',
    difficulty: stops.length > 8 ? 'advanced' : stops.length > 4 ? 'medium' : 'easy',
    stops
  };
}

/**
 * Validate preset data
 */
export function validatePreset(preset: AnimationPreset): boolean {
  if (!preset.id || !preset.name || !preset.stops || preset.stops.length === 0) {
    return false;
  }

  // Validate each stop
  for (const stop of preset.stops) {
    const [lng, lat] = stop.coordinates;
    if (
      typeof lng !== 'number' || typeof lat !== 'number' ||
      lng < -180 || lng > 180 || lat < -90 || lat > 90 ||
      typeof stop.zoom !== 'number' || stop.zoom < 0 || stop.zoom > 20 ||
      typeof stop.duration !== 'number' || stop.duration <= 0
    ) {
      return false;
    }
  }

  return true;
}