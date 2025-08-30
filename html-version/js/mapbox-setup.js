/**
 * Mapbox Setup and Initialization
 * Handles map creation, configuration, and error handling
 */

// Global variables
let map = null;
let animationManager = null;
let isMapLoaded = false;

// Map configuration
const MAP_CONFIG = {
    style: 'mapbox://styles/mapbox/satellite-streets-v12',
    center: [0, 20],
    zoom: 2,
    pitch: 0,
    bearing: 0,
    attributionControl: false,
    antialias: true,
    failIfMajorPerformanceCaveat: false
};

/**
 * Initialize the map and related components
 */
async function initializeMap() {
    try {
        // Check for Mapbox access token
        const token = getMapboxToken();
        if (!token) {
            throw new Error('Mapbox access token not found. Please add your token to the environment or script.');
        }

        // Set the access token
        mapboxgl.accessToken = token;

        // Get map container
        const container = document.getElementById('map-container');
        if (!container) {
            throw new Error('Map container not found');
        }

        // Create map instance
        map = new mapboxgl.Map({
            container: 'map-container',
            ...MAP_CONFIG
        });

        // Configure map interactions
        configureMapInteractions();

        // Set up event listeners
        setupMapEventListeners();

        console.log('🗺️ Map initialization started');

        return map;

    } catch (error) {
        console.error('Failed to initialize map:', error);
        showError(error.message);
        throw error;
    }
}

/**
 * Get Mapbox access token from various sources
 */
function getMapboxToken() {
    // Try to get from environment variable (if available)
    if (typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN) {
        return process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    }

    // Try to get from global variable
    if (typeof MAPBOX_ACCESS_TOKEN !== 'undefined') {
        return MAPBOX_ACCESS_TOKEN;
    }
    
    // Use the provided token
    const providedToken = 'pk.eyJ1Ijoiemhlbmd4aXRhbyIsImEiOiJjbWU5cmNmbzYwdGUxMnJvNjB2YnlrOHZ2In0.hVnfiziXFAYHTchy0E_JtA';
    if (providedToken && providedToken.startsWith('pk.')) {
        return providedToken;
    }

    // Try to get from localStorage
    const storedToken = localStorage.getItem('mapbox_access_token');
    if (storedToken) {
        return storedToken;
    }

    // Try to get from URL parameters (for development)
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get('token');
    if (urlToken) {
        return urlToken;
    }

    // Try to get from meta tag
    const metaToken = document.querySelector('meta[name="mapbox-token"]');
    if (metaToken) {
        return metaToken.getAttribute('content');
    }

    // Prompt user for token if not found
    const userToken = prompt(
        'Mapbox access token not found. Please enter your Mapbox access token:\n' +
        'You can get one from https://account.mapbox.com/access-tokens/'
    );

    if (userToken) {
        // Store for future use
        localStorage.setItem('mapbox_access_token', userToken);
        return userToken;
    }

    return null;
}

/**
 * Configure map interactions for recording
 */
function configureMapInteractions() {
    if (!map) return;

    // Disable rotation that might interfere with recording
    map.dragRotate.disable();
    map.touchZoomRotate.disableRotation();

    // Optimize for smooth animations
    map.scrollZoom.setWheelZoomRate(1/200); // Slower zoom for smoother recording
    
    // Enable smooth transitions
    map.setLayoutProperty = function(...args) {
        const originalMethod = mapboxgl.Map.prototype.setLayoutProperty;
        return originalMethod.apply(this, args);
    };

    console.log('⚙️ Map interactions configured');
}

/**
 * Set up map event listeners
 */
function setupMapEventListeners() {
    if (!map) return;

    // Map load event
    map.on('load', handleMapLoad);

    // Error handling
    map.on('error', handleMapError);

    // Style load event
    map.on('style.load', handleStyleLoad);

    // Move events for animation feedback
    map.on('movestart', handleMoveStart);
    map.on('moveend', handleMoveEnd);

    // Zoom events
    map.on('zoomstart', handleZoomStart);
    map.on('zoomend', handleZoomEnd);

    // Data loading events
    map.on('data', handleDataLoad);
    map.on('sourcedata', handleSourceData);

    console.log('📡 Map event listeners set up');
}

/**
 * Handle map load event
 */
function handleMapLoad() {
    console.log('🌍 Map loaded successfully');
    
    isMapLoaded = true;
    
    // Hide loading overlay
    hideLoadingOverlay();
    
    // Initialize animation manager
    try {
        animationManager = new ZoomAnimationManager(map);
        console.log('🎬 Animation manager initialized');
    } catch (error) {
        console.error('Failed to initialize animation manager:', error);
    }
    
    // Initialize UI after map loads
    setTimeout(() => {
        initializeUI();
    }, 100);

    // Trigger a repaint to ensure everything is ready
    map.triggerRepaint();
}

/**
 * Handle map error event
 */
function handleMapError(error) {
    console.error('Map error:', error);
    
    let message = 'Failed to load map. ';
    
    if (error.error && error.error.message) {
        message += error.error.message;
    } else if (error.message) {
        message += error.message;
    } else {
        message += 'Please check your internet connection and Mapbox token.';
    }
    
    showError(message);
}

/**
 * Handle style load event
 */
function handleStyleLoad() {
    console.log('🎨 Map style loaded');
}

/**
 * Handle move start event
 */
function handleMoveStart() {
    // Can be used for UI feedback during animations
}

/**
 * Handle move end event
 */
function handleMoveEnd() {
    // Can be used for UI feedback after animations
}

/**
 * Handle zoom start event
 */
function handleZoomStart() {
    // Can be used for UI feedback during zoom
}

/**
 * Handle zoom end event
 */
function handleZoomEnd() {
    // Can be used for UI feedback after zoom
}

/**
 * Handle data load event
 */
function handleDataLoad(e) {
    // Monitor data loading for performance
    if (e.dataType === 'style') {
        console.log('📦 Style data loaded');
    }
}

/**
 * Handle source data event
 */
function handleSourceData(e) {
    // Monitor source data loading
    if (e.dataType === 'visibility') {
        console.log('👁️ Layer visibility updated');
    }
}

/**
 * Show loading overlay
 */
function showLoadingOverlay() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.classList.remove('hidden');
    }
}

/**
 * Hide loading overlay
 */
function hideLoadingOverlay() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.classList.add('hidden');
    }
}

/**
 * Show error message
 */
function showError(message) {
    // Hide loading overlay
    hideLoadingOverlay();
    
    // Show error container
    const errorContainer = document.getElementById('error-container');
    const errorMessage = document.getElementById('error-message');
    
    if (errorContainer && errorMessage) {
        errorMessage.textContent = message;
        errorContainer.classList.remove('hidden');
    } else {
        // Fallback: alert
        alert('Error: ' + message);
    }
    
    console.error('💥 Error shown to user:', message);
}

/**
 * Hide error message
 */
function hideError() {
    const errorContainer = document.getElementById('error-container');
    if (errorContainer) {
        errorContainer.classList.add('hidden');
    }
}

/**
 * Get map instance
 */
function getMap() {
    return map;
}

/**
 * Get animation manager instance
 */
function getAnimationManager() {
    return animationManager;
}

/**
 * Check if map is loaded
 */
function isMapReady() {
    return isMapLoaded && map && map.loaded();
}

/**
 * Wait for map to be ready
 */
function waitForMap() {
    return new Promise((resolve) => {
        if (isMapReady()) {
            resolve(map);
        } else {
            const checkReady = () => {
                if (isMapReady()) {
                    resolve(map);
                } else {
                    setTimeout(checkReady, 100);
                }
            };
            checkReady();
        }
    });
}

/**
 * Reset map to initial view
 */
function resetMapView() {
    if (!map) return;
    
    map.flyTo({
        center: MAP_CONFIG.center,
        zoom: MAP_CONFIG.zoom,
        pitch: MAP_CONFIG.pitch,
        bearing: MAP_CONFIG.bearing,
        duration: 2000,
        essential: true
    });
}

/**
 * Optimize map for recording
 */
function optimizeForRecording() {
    if (!map) return;
    
    // Reduce map updates during recording for better performance
    map.scrollZoom.setWheelZoomRate(1/400);
    
    // Disable some interactions that might cause jitter
    map.boxZoom.disable();
    map.doubleClickZoom.disable();
    
    console.log('🔧 Map optimized for recording');
}

/**
 * Restore normal map behavior
 */
function restoreNormalBehavior() {
    if (!map) return;
    
    // Restore normal zoom rate
    map.scrollZoom.setWheelZoomRate(1/200);
    
    // Re-enable interactions
    map.boxZoom.enable();
    map.doubleClickZoom.enable();
    
    console.log('🔄 Map behavior restored');
}

/**
 * Clean up map resources
 */
function cleanupMap() {
    if (animationManager) {
        animationManager.destroy();
        animationManager = null;
    }
    
    if (map) {
        map.remove();
        map = null;
    }
    
    isMapLoaded = false;
    
    console.log('🧹 Map resources cleaned up');
}

/**
 * Handle page unload
 */
window.addEventListener('beforeunload', () => {
    cleanupMap();
});

// Export functions for global use
window.mapboxSetup = {
    initializeMap,
    getMap,
    getAnimationManager,
    isMapReady,
    waitForMap,
    resetMapView,
    optimizeForRecording,
    restoreNormalBehavior,
    cleanupMap,
    showError,
    hideError
};

// Initialize map when DOM is loaded (called from studio.html)
function initializeApp() {
    console.log('🚀 Initializing Earth Zoom Recorder...');
    
    // Show loading overlay
    showLoadingOverlay();
    
    // Initialize map
    initializeMap().then(() => {
        console.log('✅ App initialization complete');
    }).catch((error) => {
        console.error('❌ App initialization failed:', error);
    });
}