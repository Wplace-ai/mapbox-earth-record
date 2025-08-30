/**
 * ZoomAnimationManager - Central orchestrator for all zoom animations
 * Manages animation queue, state, and Mapbox integration
 */

import mapboxgl from 'mapbox-gl';

export type EasingFunction = (t: number) => number;

export interface ZoomAnimationConfig {
  duration: number;
  curve: number;
  speed: number;
  easing: EasingFunction;
  maxZoom?: number;
  essential: boolean;
}

export interface ZoomTarget {
  coordinates: [number, number];
  zoom: number;
  config: ZoomAnimationConfig;
  onComplete?: () => void;
  onProgress?: (progress: number) => void;
  onError?: (error: Error) => void;
}

export interface AnimationState {
  isAnimating: boolean;
  currentTarget: ZoomTarget | null;
  progress: number;
  startTime: number;
  duration: number;
  queuedAnimations: ZoomTarget[];
}

/**
 * Easing Functions for smooth animations
 */
export const EasingFunctions = {
  // Cinematic ease with slight overshoot
  cinematicEase: (t: number): number => {
    return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
  },

  // Earth zoom - gentle start, smooth finish
  earthZoom: (t: number): number => {
    return 1 - Math.pow(1 - t, 3);
  },

  // Smooth landing
  smoothLanding: (t: number): number => {
    return t * t * (3 - 2 * t);
  },

  // Gentle ease
  gentle: (t: number): number => {
    return Math.sin((t * Math.PI) / 2);
  },

  // Bounce ease
  bounceEase: (t: number): number => {
    if (t < 0.5) {
      return 2 * t * t;
    } else {
      return -1 + (4 - 2 * t) * t;
    }
  }
};

/**
 * Default animation configurations for different scenarios
 */
export const DEFAULT_ZOOM_CONFIGS: Record<string, ZoomAnimationConfig> = {
  CLUSTER_ZOOM: {
    duration: 1500,
    curve: 1.42,
    speed: 1.2,
    easing: EasingFunctions.cinematicEase,
    essential: true
  },
  
  YOUTUBE_PIN_ZOOM: {
    duration: 2500,
    curve: 1.8,
    speed: 0.8,
    easing: EasingFunctions.earthZoom,
    essential: true,
    maxZoom: 16
  },
  
  SOCIAL_PIN_ZOOM: {
    duration: 2000,
    curve: 1.5,
    speed: 1.0,
    easing: EasingFunctions.smoothLanding,
    essential: true,
    maxZoom: 14
  },
  
  IMAGE_PIN_ZOOM: {
    duration: 1800,
    curve: 1.3,
    speed: 1.1,
    easing: EasingFunctions.cinematicEase,
    essential: true,
    maxZoom: 15
  },

  GENTLE_ZOOM: {
    duration: 1000,
    curve: 1.0,
    speed: 1.5,
    easing: EasingFunctions.gentle,
    essential: true,
    maxZoom: 18
  },

  WORLD_TOUR: {
    duration: 3000,
    curve: 1.5,
    speed: 0.8,
    easing: EasingFunctions.earthZoom,
    essential: true,
    maxZoom: 12
  }
};

export class ZoomAnimationManager {
  private map: mapboxgl.Map;
  private animationState: AnimationState;
  private animationTimeoutId: number | null = null;
  private progressIntervalId: number | null = null;
  private readonly ANIMATION_TIMEOUT = 10000; // 10 seconds max
  private readonly PROGRESS_INTERVAL = 16; // ~60fps

  constructor(map: mapboxgl.Map) {
    this.map = map;
    this.animationState = {
      isAnimating: false,
      currentTarget: null,
      progress: 0,
      startTime: 0,
      duration: 0,
      queuedAnimations: []
    };
  }

  /**
   * Animate to a specific target with custom configuration
   */
  public async animateToTarget(target: ZoomTarget): Promise<void> {
    try {
      // Validate target
      if (!this.validateZoomTarget(target)) {
        throw new Error('Invalid zoom target provided');
      }

      // Cancel current animation if running
      if (this.animationState.isAnimating) {
        this.cancelCurrentAnimation();
      }

      // Clear any queued animations
      this.animationState.queuedAnimations = [];

      // Start new animation
      await this.executeAnimation(target);
    } catch (error) {
      console.error('Animation failed:', error);
      if (target.onError) {
        target.onError(error as Error);
      }
      throw error;
    }
  }

  /**
   * Queue an animation to be executed after current one completes
   */
  public queueAnimation(target: ZoomTarget): void {
    if (!this.validateZoomTarget(target)) {
      console.warn('Invalid zoom target, skipping queue');
      return;
    }

    this.animationState.queuedAnimations.push(target);
  }

  /**
   * Cancel the current animation
   */
  public cancelCurrentAnimation(): void {
    if (!this.animationState.isAnimating) {
      return;
    }

    // Clear timeouts and intervals
    if (this.animationTimeoutId) {
      clearTimeout(this.animationTimeoutId);
      this.animationTimeoutId = null;
    }

    if (this.progressIntervalId) {
      clearInterval(this.progressIntervalId);
      this.progressIntervalId = null;
    }

    // Stop map animation
    this.map.stop();

    // Reset state
    this.resetAnimationState();
  }

  /**
   * Get current animation state
   */
  public getAnimationState(): Readonly<AnimationState> {
    return { ...this.animationState };
  }

  /**
   * Check if animation is currently running
   */
  public isAnimating(): boolean {
    return this.animationState.isAnimating;
  }

  /**
   * Execute the animation
   */
  private async executeAnimation(target: ZoomTarget): Promise<void> {
    return new Promise((resolve, reject) => {
      // Set animation state
      this.animationState = {
        isAnimating: true,
        currentTarget: target,
        progress: 0,
        startTime: Date.now(),
        duration: target.config.duration,
        queuedAnimations: this.animationState.queuedAnimations
      };

      // Set animation timeout
      this.animationTimeoutId = window.setTimeout(() => {
        this.cancelCurrentAnimation();
        reject(new Error('Animation timeout'));
      }, this.ANIMATION_TIMEOUT);

      // Start progress tracking
      this.startProgressTracking(target);

      // Configure Mapbox flyTo options
      const flyToOptions = {
        center: target.coordinates,
        zoom: Math.min(target.zoom, target.config.maxZoom || 18),
        duration: target.config.duration,
        curve: target.config.curve,
        speed: target.config.speed,
        essential: target.config.essential,
        easing: this.createMapboxEasing(target.config.easing)
      };

      // Handle animation completion
      const handleComplete = () => {
        this.stopProgressTracking();
        
        // Clear timeout
        if (this.animationTimeoutId) {
          clearTimeout(this.animationTimeoutId);
          this.animationTimeoutId = null;
        }

        // Execute completion callback
        if (target.onComplete) {
          try {
            target.onComplete();
          } catch (error) {
            console.error('Error in animation completion callback:', error);
          }
        }

        // Reset state
        this.resetAnimationState();

        // Process queued animations
        this.processQueue();

        resolve();
      };

      // Handle animation error
      const handleError = (error: any) => {
        this.stopProgressTracking();
        
        if (this.animationTimeoutId) {
          clearTimeout(this.animationTimeoutId);
          this.animationTimeoutId = null;
        }

        this.resetAnimationState();
        reject(error);
      };

      // Start Mapbox animation
      try {
        this.map.flyTo(flyToOptions);
        
        // Listen for moveend event to detect completion
        const onMoveEnd = () => {
          this.map.off('moveend', onMoveEnd);
          this.map.off('error', onError);
          handleComplete();
        };

        const onError = (e: any) => {
          this.map.off('moveend', onMoveEnd);
          this.map.off('error', onError);
          handleError(e);
        };

        this.map.once('moveend', onMoveEnd);
        this.map.once('error', onError);

      } catch (error) {
        handleError(error);
      }
    });
  }

  /**
   * Start tracking animation progress
   */
  private startProgressTracking(target: ZoomTarget): void {
    if (!target.onProgress) {
      return;
    }

    this.progressIntervalId = window.setInterval(() => {
      const elapsed = Date.now() - this.animationState.startTime;
      const progress = Math.min(elapsed / this.animationState.duration, 1);
      
      this.animationState.progress = progress;
      
      if (target.onProgress) {
        target.onProgress(progress);
      }

      // Stop tracking when complete
      if (progress >= 1) {
        this.stopProgressTracking();
      }
    }, this.PROGRESS_INTERVAL);
  }

  /**
   * Stop progress tracking
   */
  private stopProgressTracking(): void {
    if (this.progressIntervalId) {
      clearInterval(this.progressIntervalId);
      this.progressIntervalId = null;
    }
  }

  /**
   * Reset animation state
   */
  private resetAnimationState(): void {
    this.animationState.isAnimating = false;
    this.animationState.currentTarget = null;
    this.animationState.progress = 0;
    this.animationState.startTime = 0;
    this.animationState.duration = 0;
  }

  /**
   * Process queued animations
   */
  private async processQueue(): Promise<void> {
    if (this.animationState.queuedAnimations.length === 0) {
      return;
    }

    const nextTarget = this.animationState.queuedAnimations.shift();
    if (nextTarget) {
      try {
        await this.executeAnimation(nextTarget);
      } catch (error) {
        console.error('Queued animation failed:', error);
        // Continue processing queue even if one animation fails
        this.processQueue();
      }
    }
  }

  /**
   * Create Mapbox-compatible easing function
   */
  private createMapboxEasing(easingFn: EasingFunction): (t: number) => number {
    return (t: number) => {
      try {
        const result = easingFn(t);
        return isNaN(result) ? t : result;
      } catch (error) {
        console.warn('Easing function error, falling back to linear:', error);
        return t;
      }
    };
  }

  /**
   * Validate zoom target
   */
  private validateZoomTarget(target: ZoomTarget): boolean {
    if (!target || !target.coordinates || !target.config) {
      return false;
    }

    const [lng, lat] = target.coordinates;
    
    // Validate coordinates
    if (typeof lng !== 'number' || typeof lat !== 'number' ||
        lng < -180 || lng > 180 || lat < -90 || lat > 90 ||
        isNaN(lng) || isNaN(lat)) {
      return false;
    }

    // Validate zoom level
    if (typeof target.zoom !== 'number' || target.zoom < 0 || target.zoom > 24 || isNaN(target.zoom)) {
      return false;
    }

    // Validate config
    const config = target.config;
    if (typeof config.duration !== 'number' || config.duration <= 0 ||
        typeof config.curve !== 'number' || config.curve <= 0 ||
        typeof config.speed !== 'number' || config.speed <= 0) {
      return false;
    }

    return true;
  }

  /**
   * Cleanup resources
   */
  public destroy(): void {
    this.cancelCurrentAnimation();
    this.animationState.queuedAnimations = [];
  }
}