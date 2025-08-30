/**
 * Animation Presets for Earth Zoom Recorder
 * Defines common animation patterns and locations
 */

// Default zoom animation configurations
const DEFAULT_ZOOM_CONFIGS = {
    WORLD_TOUR: {
        duration: 3000,
        essential: true,
        easing: function(t) {
            return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
        }
    },
    SMOOTH_FLIGHT: {
        duration: 2000,
        essential: true,
        curve: 1.42,
        easing: function(t) {
            return t * t * (3 - 2 * t);
        }
    },
    QUICK_JUMP: {
        duration: 1000,
        essential: true,
        easing: function(t) {
            return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        }
    }
};

// World Tour Stop Interface
class WorldTourStop {
    constructor(name, coordinates, zoom, duration, description = '') {
        this.name = name;
        this.coordinates = coordinates; // [lng, lat]
        this.zoom = zoom;
        this.duration = duration; // seconds to stay at this location
        this.description = description;
    }
}

// Animation Preset Interface
class AnimationPreset {
    constructor(id, name, description, duration, category, difficulty, stops, thumbnail = '') {
        this.id = id;
        this.name = name;
        this.description = description;
        this.thumbnail = thumbnail;
        this.duration = duration; // total duration in seconds
        this.category = category; // 'world-tour' | 'city-focus' | 'natural-wonders' | 'custom'
        this.difficulty = difficulty; // 'easy' | 'medium' | 'advanced'
        this.stops = stops;
    }
}

/**
 * Built-in World Tour Presets
 */
const BUILTIN_PRESETS = [
    new AnimationPreset(
        'classic-world-tour',
        'Classic World Tour',
        "A journey through the world's most iconic cities",
        45,
        'world-tour',
        'easy',
        [
            new WorldTourStop('New York', [-74.006, 40.7128], 11, 4),
            new WorldTourStop('London', [-0.1276, 51.5074], 11, 4),
            new WorldTourStop('Paris', [2.3522, 48.8566], 12, 4),
            new WorldTourStop('Tokyo', [139.6917, 35.6895], 11, 4),
            new WorldTourStop('Dubai', [55.2708, 25.2048], 12, 4),
            new WorldTourStop('Sydney', [151.2093, -33.8688], 11, 4),
            new WorldTourStop('São Paulo', [-46.6333, -23.5505], 10, 4),
            new WorldTourStop('Cairo', [31.2357, 30.0444], 11, 4)
        ]
    ),

    new AnimationPreset(
        'natural-wonders',
        'Natural Wonders',
        "Explore Earth's most breathtaking natural formations",
        50,
        'natural-wonders',
        'medium',
        [
            new WorldTourStop('Grand Canyon', [-112.1401, 36.0544], 13, 5),
            new WorldTourStop('Mount Everest', [86.9250, 27.9881], 14, 5),
            new WorldTourStop('Great Barrier Reef', [145.7781, -16.2859], 12, 5),
            new WorldTourStop('Amazon Rainforest', [-60.0261, -3.4653], 10, 5),
            new WorldTourStop('Sahara Desert', [13.2543, 23.8059], 9, 5),
            new WorldTourStop('Victoria Falls', [25.8572, -17.9243], 14, 5),
            new WorldTourStop('Northern Lights (Norway)', [23.6816, 68.9722], 8, 5),
            new WorldTourStop('Maldives', [73.2207, 3.2028], 12, 5)
        ]
    ),

    new AnimationPreset(
        'space-to-earth',
        'Space to Earth',
        'Journey from the cosmic perspective down to street level',
        30,
        'city-focus',
        'advanced',
        [
            new WorldTourStop('Global View', [0, 20], 1, 3),
            new WorldTourStop('Europe Continent', [10, 54], 3, 3),
            new WorldTourStop('Western Europe', [2, 50], 5, 3),
            new WorldTourStop('France', [2.3522, 48.8566], 7, 3),
            new WorldTourStop('Paris Region', [2.3522, 48.8566], 10, 3),
            new WorldTourStop('Central Paris', [2.3522, 48.8566], 13, 3),
            new WorldTourStop('Eiffel Tower Area', [2.2945, 48.8584], 16, 6),
            new WorldTourStop('Street Level', [2.2945, 48.8584], 18, 6)
        ]
    ),

    new AnimationPreset(
        'asian-capitals',
        'Asian Capitals',
        'Tour through the bustling capitals of Asia',
        35,
        'world-tour',
        'easy',
        [
            new WorldTourStop('Beijing', [116.4074, 39.9042], 11, 4),
            new WorldTourStop('Seoul', [126.9780, 37.5665], 11, 4),
            new WorldTourStop('Tokyo', [139.6917, 35.6895], 11, 4),
            new WorldTourStop('Bangkok', [100.5018, 13.7563], 11, 4),
            new WorldTourStop('Singapore', [103.8198, 1.3521], 12, 4),
            new WorldTourStop('Kuala Lumpur', [101.6869, 3.1390], 12, 4),
            new WorldTourStop('Jakarta', [106.8451, -6.2088], 11, 4),
            new WorldTourStop('Manila', [120.9842, 14.5995], 11, 4),
            new WorldTourStop('New Delhi', [77.1025, 28.7041], 11, 3)
        ]
    ),

    new AnimationPreset(
        'mediterranean-coast',
        'Mediterranean Coast',
        'Cruise along the beautiful Mediterranean coastline',
        40,
        'natural-wonders',
        'medium',
        [
            new WorldTourStop('Barcelona', [2.1734, 41.3851], 12, 4),
            new WorldTourStop('Nice', [7.2619, 43.7102], 13, 4),
            new WorldTourStop('Rome', [12.4964, 41.9028], 11, 4),
            new WorldTourStop('Dubrovnik', [18.0944, 42.6507], 14, 4),
            new WorldTourStop('Athens', [23.7275, 37.9838], 12, 4),
            new WorldTourStop('Istanbul', [28.9784, 41.0082], 12, 4),
            new WorldTourStop('Santorini', [25.4615, 36.3932], 14, 5),
            new WorldTourStop('Cyprus', [33.4299, 35.1264], 10, 4),
            new WorldTourStop('Palermo', [13.3614, 38.1157], 12, 4),
            new WorldTourStop('Ibiza', [1.4206, 38.9067], 13, 3)
        ]
    ),

    new AnimationPreset(
        'modern-skylines',
        'Modern Skylines',
        "Showcase the world's most impressive urban skylines",
        30,
        'city-focus',
        'easy',
        [
            new WorldTourStop('Manhattan', [-73.9857, 40.7484], 14, 4),
            new WorldTourStop('Dubai Marina', [55.1376, 25.0775], 15, 4),
            new WorldTourStop('Hong Kong Central', [114.1694, 22.3193], 14, 4),
            new WorldTourStop('Singapore CBD', [103.8518, 1.2797], 15, 4),
            new WorldTourStop('Shanghai Bund', [121.4944, 31.2397], 14, 4),
            new WorldTourStop('London City', [-0.0875, 51.5137], 14, 4),
            new WorldTourStop('Toronto CN Tower', [-79.3871, 43.6426], 15, 3),
            new WorldTourStop('Sydney Harbour', [151.2111, -33.8567], 14, 3)
        ]
    )
];

/**
 * Get preset by ID
 */
function getPresetById(id) {
    return BUILTIN_PRESETS.find(preset => preset.id === id);
}

/**
 * Get presets by category
 */
function getPresetsByCategory(category) {
    return BUILTIN_PRESETS.filter(preset => preset.category === category);
}

/**
 * Get presets by difficulty
 */
function getPresetsByDifficulty(difficulty) {
    return BUILTIN_PRESETS.filter(preset => preset.difficulty === difficulty);
}

/**
 * Convert preset to ZoomTarget array for animation
 */
function presetToZoomTargets(preset) {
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
        onError: (error) => {
            console.error(`Failed to reach ${stop.name}:`, error);
        }
    }));
}

/**
 * Create a custom preset
 */
function createCustomPreset(name, description, stops) {
    const totalDuration = stops.reduce((sum, stop) => sum + stop.duration, 0);
    
    return new AnimationPreset(
        `custom-${Date.now()}`,
        name,
        description,
        totalDuration,
        'custom',
        stops.length > 8 ? 'advanced' : stops.length > 4 ? 'medium' : 'easy',
        stops
    );
}

/**
 * Validate preset data
 */
function validatePreset(preset) {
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

/**
 * Get all available categories
 */
function getAvailableCategories() {
    const categories = new Set();
    BUILTIN_PRESETS.forEach(preset => categories.add(preset.category));
    return Array.from(categories);
}

/**
 * Get all available difficulties
 */
function getAvailableDifficulties() {
    const difficulties = new Set();
    BUILTIN_PRESETS.forEach(preset => difficulties.add(preset.difficulty));
    return Array.from(difficulties);
}

/**
 * Search presets by name or description
 */
function searchPresets(query) {
    const lowerQuery = query.toLowerCase();
    return BUILTIN_PRESETS.filter(preset =>
        preset.name.toLowerCase().includes(lowerQuery) ||
        preset.description.toLowerCase().includes(lowerQuery) ||
        preset.stops.some(stop => stop.name.toLowerCase().includes(lowerQuery))
    );
}

// Export for use in other modules (if using ES6 modules)
// In a browser environment, these will be available globally
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        BUILTIN_PRESETS,
        DEFAULT_ZOOM_CONFIGS,
        WorldTourStop,
        AnimationPreset,
        getPresetById,
        getPresetsByCategory,
        getPresetsByDifficulty,
        presetToZoomTargets,
        createCustomPreset,
        validatePreset,
        getAvailableCategories,
        getAvailableDifficulties,
        searchPresets
    };
}