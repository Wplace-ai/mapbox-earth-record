/**
 * Zoom Animation Manager for Earth Zoom Recorder
 * Handles smooth camera movements and animations
 */

// Easing functions for smooth animations
const EasingFunctions = {
    // Linear
    linear: t => t,
    
    // Ease In/Out
    easeInOut: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
    easeIn: t => t * t * t,
    easeOut: t => (--t) * t * t + 1,
    
    // Smooth step
    smoothStep: t => t * t * (3 - 2 * t),
    smootherStep: t => t * t * t * (t * (t * 6 - 15) + 10),
    
    // Bounce
    bounce: t => {
        const n1 = 7.5625;
        const d1 = 2.75;
        
        if (t < 1 / d1) {
            return n1 * t * t;
        } else if (t < 2 / d1) {
            return n1 * (t -= 1.5 / d1) * t + 0.75;
        } else if (t < 2.5 / d1) {
            return n1 * (t -= 2.25 / d1) * t + 0.9375;
        } else {
            return n1 * (t -= 2.625 / d1) * t + 0.984375;
        }
    },
    
    // Elastic
    elastic: t => {
        const c4 = (2 * Math.PI) / 3;
        return t === 0
            ? 0
            : t === 1
            ? 1
            : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
    }
};

// Zoom Target Interface
class ZoomTarget {
    constructor(coordinates, zoom, config = {}, onComplete = null, onError = null) {
        this.coordinates = coordinates; // [lng, lat]
        this.zoom = zoom;
        this.config = {
            duration: 2000,
            essential: true,
            easing: EasingFunctions.smoothStep,
            curve: 1.42,
            ...config
        };
        this.onComplete = onComplete;
        this.onError = onError;
    }
}

// Animation State
class AnimationState {
    constructor() {
        this.isAnimating = false;
        this.currentAnimation = null;
        this.animationQueue = [];
        this.startTime = null;
        this.startPosition = null;
        this.targetPosition = null;
    }
    
    reset() {
        this.isAnimating = false;
        this.currentAnimation = null;
        this.animationQueue = [];
        this.startTime = null;
        this.startPosition = null;
        this.targetPosition = null;
    }
}

/**
 * Zoom Animation Manager Class
 */
class ZoomAnimationManager {
    constructor(map) {
        this.map = map;
        this.state = new AnimationState();
        this.animationId = null;
        this.listeners = {
            animationStart: [],
            animationEnd: [],
            animationProgress: [],
            animationError: []
        };
        
        // Bind methods
        this.handleMapMove = this.handleMapMove.bind(this);
        
        // Set up event listeners
        this.setupEventListeners();
        
        console.log('🎬 ZoomAnimationManager initialized');
    }
    
    /**
     * Set up map event listeners
     */
    setupEventListeners() {
        if (this.map) {
            this.map.on('moveend', this.handleMapMove);
            this.map.on('error', this.handleMapError.bind(this));
        }
    }
    
    /**
     * Handle map move events
     */
    handleMapMove() {
        if (this.state.isAnimating && this.state.currentAnimation) {
            // Check if we've reached the target
            const currentCenter = this.map.getCenter();
            const currentZoom = this.map.getZoom();
            const target = this.state.currentAnimation;
            
            const centerDistance = this.calculateDistance(
                [currentCenter.lng, currentCenter.lat],
                target.coordinates
            );
            const zoomDistance = Math.abs(currentZoom - target.zoom);
            
            // If we're close enough to the target, complete the animation
            if (centerDistance < 0.001 && zoomDistance < 0.1) {
                this.completeCurrentAnimation();
            }
        }
    }
    
    /**
     * Handle map errors
     */
    handleMapError(error) {
        console.error('Map error during animation:', error);
        this.emit('animationError', error);
        if (this.state.currentAnimation && this.state.currentAnimation.onError) {
            this.state.currentAnimation.onError(error);
        }
        this.stopAnimation();
    }
    
    /**
     * Add event listener
     */
    on(event, callback) {
        if (this.listeners[event]) {
            this.listeners[event].push(callback);
        }
    }
    
    /**
     * Remove event listener
     */
    off(event, callback) {
        if (this.listeners[event]) {
            const index = this.listeners[event].indexOf(callback);
            if (index > -1) {
                this.listeners[event].splice(index, 1);
            }
        }
    }
    
    /**
     * Emit event
     */
    emit(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(callback => callback(data));
        }
    }
    
    /**
     * Animate to a single target
     */
    async animateToTarget(target) {
        return new Promise((resolve, reject) => {
            if (!this.map || !target) {
                reject(new Error('Map or target not available'));
                return;
            }
            
            const zoomTarget = target instanceof ZoomTarget ? target : new ZoomTarget(
                target.coordinates,
                target.zoom,
                target.config,
                target.onComplete,
                target.onError
            );
            
            // Set up completion callbacks
            const originalOnComplete = zoomTarget.onComplete;
            const originalOnError = zoomTarget.onError;
            
            zoomTarget.onComplete = () => {
                if (originalOnComplete) originalOnComplete();
                resolve();
            };
            
            zoomTarget.onError = (error) => {
                if (originalOnError) originalOnError(error);
                reject(error);
            };
            
            this.addToQueue(zoomTarget);
            this.processQueue();
        });
    }
    
    /**
     * Animate through multiple targets in sequence
     */
    async animateSequence(targets, globalConfig = {}) {
        try {
            for (let i = 0; i < targets.length; i++) {
                const target = targets[i];
                const mergedConfig = {
                    ...target.config,
                    ...globalConfig
                };
                
                const zoomTarget = new ZoomTarget(
                    target.coordinates,
                    target.zoom,
                    mergedConfig,
                    target.onComplete,
                    target.onError
                );
                
                await this.animateToTarget(zoomTarget);
                
                // Wait for the duration specified in the target
                if (target.duration && target.duration > 0) {
                    await this.wait(target.duration);
                }
            }
        } catch (error) {
            console.error('Animation sequence error:', error);
            throw error;
        }
    }
    
    /**
     * Add target to animation queue
     */
    addToQueue(target) {
        this.state.animationQueue.push(target);
    }
    
    /**
     * Process the animation queue
     */
    processQueue() {
        if (this.state.isAnimating || this.state.animationQueue.length === 0) {
            return;
        }
        
        const nextTarget = this.state.animationQueue.shift();
        this.startAnimation(nextTarget);
    }
    
    /**
     * Start animation to target
     */
    startAnimation(target) {
        if (!this.map || !target) {
            console.error('Cannot start animation: map or target missing');
            return;
        }
        
        this.state.isAnimating = true;
        this.state.currentAnimation = target;
        this.state.startTime = Date.now();
        
        // Get current position
        const currentCenter = this.map.getCenter();
        const currentZoom = this.map.getZoom();
        
        this.state.startPosition = {
            center: [currentCenter.lng, currentCenter.lat],
            zoom: currentZoom
        };
        
        this.state.targetPosition = {
            center: target.coordinates,
            zoom: target.zoom
        };
        
        console.log(`🎯 Starting animation to ${target.coordinates} at zoom ${target.zoom}`);
        
        this.emit('animationStart', {
            target,
            startPosition: this.state.startPosition,
            targetPosition: this.state.targetPosition
        });
        
        // Use Mapbox's flyTo method for smooth animation
        this.map.flyTo({
            center: target.coordinates,
            zoom: target.zoom,
            duration: target.config.duration,
            essential: target.config.essential,
            curve: target.config.curve,
            easing: target.config.easing
        });
        
        // Set up completion timeout as fallback
        setTimeout(() => {
            if (this.state.isAnimating && this.state.currentAnimation === target) {
                this.completeCurrentAnimation();
            }
        }, target.config.duration + 1000);
    }
    
    /**
     * Complete current animation
     */
    completeCurrentAnimation() {
        if (!this.state.currentAnimation) return;
        
        const target = this.state.currentAnimation;
        
        console.log(`✅ Animation completed to ${target.coordinates}`);
        
        this.emit('animationEnd', {
            target,
            endPosition: {
                center: this.map.getCenter(),
                zoom: this.map.getZoom()
            }
        });
        
        // Call completion callback
        if (target.onComplete) {
            try {
                target.onComplete();
            } catch (error) {
                console.error('Error in animation completion callback:', error);
            }
        }
        
        // Reset animation state
        this.state.isAnimating = false;
        this.state.currentAnimation = null;
        this.state.startTime = null;
        this.state.startPosition = null;
        this.state.targetPosition = null;
        
        // Process next in queue
        setTimeout(() => this.processQueue(), 100);
    }
    
    /**
     * Stop all animations
     */
    stopAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        this.state.reset();
        
        if (this.map) {
            this.map.stop();
        }
        
        console.log('⏹️ Animation stopped');
    }
    
    /**
     * Clear animation queue
     */
    clearQueue() {
        this.state.animationQueue = [];
        console.log('🗑️ Animation queue cleared');
    }
    
    /**
     * Check if currently animating
     */
    isAnimating() {
        return this.state.isAnimating;
    }
    
    /**
     * Get current animation progress (0-1)
     */
    getProgress() {
        if (!this.state.isAnimating || !this.state.startTime) {
            return 0;
        }
        
        const elapsed = Date.now() - this.state.startTime;
        const duration = this.state.currentAnimation?.config?.duration || 1000;
        
        return Math.min(elapsed / duration, 1);
    }
    
    /**
     * Calculate distance between two coordinates
     */
    calculateDistance(coord1, coord2) {
        const [lng1, lat1] = coord1;
        const [lng2, lat2] = coord2;
        
        const R = 6371; // Earth's radius in kilometers
        const dLat = this.degToRad(lat2 - lat1);
        const dLng = this.degToRad(lng2 - lng1);
        
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(this.degToRad(lat1)) * Math.cos(this.degToRad(lat2)) *
                Math.sin(dLng / 2) * Math.sin(dLng / 2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
    
    /**
     * Convert degrees to radians
     */
    degToRad(deg) {
        return deg * (Math.PI / 180);
    }
    
    /**
     * Wait for specified milliseconds
     */
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    /**
     * Destroy the animation manager
     */
    destroy() {
        this.stopAnimation();
        this.clearQueue();
        
        if (this.map) {
            this.map.off('moveend', this.handleMapMove);
            this.map.off('error', this.handleMapError);
        }
        
        // Clear all listeners
        Object.keys(this.listeners).forEach(event => {
            this.listeners[event] = [];
        });
        
        console.log('🧹 ZoomAnimationManager destroyed');
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ZoomAnimationManager,
        ZoomTarget,
        EasingFunctions,
        DEFAULT_ZOOM_CONFIGS
    };
}