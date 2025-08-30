/**
 * UI Controller for Earth Zoom Recorder
 * Handles all user interface interactions and state management
 */

// Global state
let appState = {
    // UI state
    isRecorderPanelOpen: false,
    currentMode: 'manual', // 'manual' | 'world-tour'
    
    // Recording state
    isRecording: false,
    recordingMode: 'canvas', // 'canvas' | 'screen'
    includeAudio: false,
    useRegionCapture: false,
    recordingRegion: {
        x: typeof window !== 'undefined' ? window.screen.width * 0.25 : 0,
        y: typeof window !== 'undefined' ? window.screen.height * 0.25 : 0,
        width: typeof window !== 'undefined' ? window.screen.width * 0.5 : 800,
        height: typeof window !== 'undefined' ? window.screen.height * 0.5 : 600
    },
    duration: 10000,
    quality: 'medium',
    frameRate: 30,
    
    // World tour state
    selectedPreset: null,
    isCreatingTour: false,
    
    // Recording result
    lastRecordingResult: null,
    
    // Recorder instances
    videoRecorder: null,
    
    // Support flags
    canvasSupported: true,
    screenSupported: true
};

/**
 * Initialize UI when map is ready
 */
function initializeUI() {
    console.log('🎛️ Initializing UI...');
    
    // Check browser support
    checkBrowserSupport();
    
    // Initialize preset selector
    initializePresetSelector();
    
    // Set up event listeners
    setupEventListeners();
    
    // Initialize region selector
    initializeRegionSelector();
    
    // Initialize icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Update UI state
    updateUI();
    
    console.log('✅ UI initialized');
}

/**
 * Check browser support for recording features
 */
function checkBrowserSupport() {
    appState.canvasSupported = VideoRecorder.isSupported('canvas');
    appState.screenSupported = VideoRecorder.isSupported('screen');
    
    console.log('🔍 Browser support:', {
        canvas: appState.canvasSupported,
        screen: appState.screenSupported
    });
    
    // Auto-select screen mode if canvas not supported
    if (!appState.canvasSupported && appState.screenSupported) {
        appState.recordingMode = 'screen';
    }
}

/**
 * Initialize preset selector dropdown
 */
function initializePresetSelector() {
    const presetSelect = document.getElementById('preset-select');
    if (!presetSelect || !BUILTIN_PRESETS) return;
    
    // Clear existing options
    presetSelect.innerHTML = '';
    
    // Add preset options
    BUILTIN_PRESETS.forEach(preset => {
        const option = document.createElement('option');
        option.value = preset.id;
        option.textContent = `${preset.name} (${preset.stops.length} stops)`;
        presetSelect.appendChild(option);
    });
    
    // Set default selection
    if (BUILTIN_PRESETS.length > 0) {
        appState.selectedPreset = BUILTIN_PRESETS[0];
        updatePresetInfo();
    }
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // Region selector inputs
    const regionInputs = ['region-x', 'region-y', 'region-width', 'region-height'];
    regionInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', updateRegionPreview);
        }
    });
    
    console.log('📡 Event listeners set up');
}

/**
 * Toggle recorder panel visibility
 */
function toggleRecorderPanel() {
    appState.isRecorderPanelOpen = !appState.isRecorderPanelOpen;
    
    const panel = document.getElementById('recorder-panel');
    const toggle = document.getElementById('recorder-toggle');
    
    if (panel) {
        if (appState.isRecorderPanelOpen) {
            panel.classList.remove('hidden');
        } else {
            panel.classList.add('hidden');
        }
    }
    
    console.log('🎛️ Recorder panel toggled:', appState.isRecorderPanelOpen);
}

/**
 * Set recording mode (canvas/screen)
 */
function setRecordingMode(mode) {
    if (!appState.canvasSupported && mode === 'canvas') {
        showError('Canvas recording not supported in this browser');
        return;
    }
    
    if (!appState.screenSupported && mode === 'screen') {
        showError('Screen recording not supported in this browser');
        return;
    }
    
    appState.recordingMode = mode;
    updateUI();
    
    console.log('📹 Recording mode set to:', mode);
}

/**
 * Set mode (manual/world-tour)
 */
function setMode(mode) {
    appState.currentMode = mode;
    updateUI();
    
    console.log('🎮 Mode set to:', mode);
}

/**
 * Toggle audio recording
 */
function toggleAudio() {
    appState.includeAudio = !appState.includeAudio;
    updateUI();
    
    console.log('🔊 Audio toggled:', appState.includeAudio);
}

/**
 * Set recording duration
 */
function setDuration(duration) {
    appState.duration = duration;
    updateUI();
    
    console.log('⏱️ Duration set to:', duration);
}

/**
 * Update quality setting
 */
function updateQuality() {
    const select = document.getElementById('quality-select');
    if (select) {
        appState.quality = select.value;
        console.log('🎨 Quality set to:', appState.quality);
    }
}

/**
 * Update frame rate setting
 */
function updateFrameRate() {
    const select = document.getElementById('framerate-select');
    if (select) {
        appState.frameRate = parseInt(select.value);
        console.log('🎞️ Frame rate set to:', appState.frameRate);
    }
}

/**
 * Update preset selection
 */
function updatePreset() {
    const select = document.getElementById('preset-select');
    if (select && BUILTIN_PRESETS) {
        const preset = BUILTIN_PRESETS.find(p => p.id === select.value);
        if (preset) {
            appState.selectedPreset = preset;
            updatePresetInfo();
            console.log('🌍 Preset selected:', preset.name);
        }
    }
}

/**
 * Update preset info display
 */
function updatePresetInfo() {
    const infoElement = document.getElementById('preset-info');
    if (!infoElement || !appState.selectedPreset) return;
    
    const preset = appState.selectedPreset;
    infoElement.innerHTML = `
        <div class="preset-title">${preset.description}</div>
        Duration: ~${preset.duration}s • ${preset.stops.length} stops
    `;
}

/**
 * Toggle manual recording
 */
async function toggleRecording() {
    if (appState.isRecording) {
        stopManualRecording();
    } else {
        await startManualRecording();
    }
}

/**
 * Start manual recording
 */
async function startManualRecording() {
    try {
        const map = getMap();
        if (!map) {
            throw new Error('Map not ready');
        }
        
        // Clean up any existing recorder
        if (appState.videoRecorder) {
            appState.videoRecorder.destroy();
        }
        
        // Create appropriate recorder
        if (appState.recordingMode === 'screen') {
            appState.videoRecorder = createScreenRecorder({
                onRecordingComplete: handleRecordingComplete,
                onError: handleRecordingError
            });
        } else {
            appState.videoRecorder = createMapboxVideoRecorder(map, {
                onRecordingComplete: handleRecordingComplete,
                onError: handleRecordingError
            });
        }
        
        if (!appState.videoRecorder) {
            throw new Error('Failed to create video recorder');
        }
        
        // Start recording
        const options = getRecordingOptions();
        await appState.videoRecorder.startRecording(options);
        
        appState.isRecording = true;
        updateRecordingStatus('recording', 'Recording...');
        updateUI();
        
        console.log('🎬 Manual recording started');
        
    } catch (error) {
        console.error('Failed to start recording:', error);
        handleRecordingError(error);
    }
}

/**
 * Stop manual recording
 */
function stopManualRecording() {
    if (appState.videoRecorder && appState.isRecording) {
        appState.videoRecorder.stopRecording();
        console.log('⏹️ Manual recording stopped');
    }
}

/**
 * Start world tour recording
 */
async function startWorldTour() {
    try {
        const map = getMap();
        const animationManager = getAnimationManager();
        
        if (!map || !animationManager) {
            throw new Error('Map or animation manager not ready');
        }
        
        if (!appState.selectedPreset || !appState.selectedPreset.stops.length) {
            throw new Error('No preset selected');
        }
        
        // Clean up any existing recorder
        if (appState.videoRecorder) {
            appState.videoRecorder.destroy();
        }
        
        // Create recorder
        if (appState.recordingMode === 'screen') {
            appState.videoRecorder = createScreenRecorder({
                onRecordingComplete: handleRecordingComplete,
                onError: handleRecordingError
            });
        } else {
            appState.videoRecorder = createMapboxVideoRecorder(map, {
                onRecordingComplete: handleRecordingComplete,
                onError: handleRecordingError
            });
        }
        
        if (!appState.videoRecorder) {
            throw new Error('Failed to create video recorder');
        }
        
        appState.isRecording = true;
        appState.isCreatingTour = true;
        updateRecordingStatus('recording', 'Recording tour...');
        updateUI();
        
        // Start recording
        const options = {
            ...getRecordingOptions(),
            videoBitsPerSecond: Math.max(getQualityBitrate(), 3000000) // Higher quality for tours
        };
        await appState.videoRecorder.startRecording(options);
        
        // Execute world tour sequence
        await createWorldTourSequence(appState.selectedPreset.stops, animationManager, map);
        
        // Stop recording
        if (appState.videoRecorder && typeof appState.videoRecorder.stopRecording === 'function') {
            appState.videoRecorder.stopRecording();
        } else {
            console.warn('⚠️ Video recorder not available or missing stopRecording method');
        }
        
        console.log('🌍 World tour completed');
        
    } catch (error) {
        console.error('World tour failed:', error);
        handleRecordingError(error);
    } finally {
        appState.isCreatingTour = false;
        updateUI();
    }
}

/**
 * Create world tour animation sequence
 */
async function createWorldTourSequence(stops, animationManager, map) {
    // Start from global view
    await new Promise(resolve => {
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
        
        const zoomTarget = new ZoomTarget(
            stop.coordinates,
            stop.zoom,
            {
                ...DEFAULT_ZOOM_CONFIGS.WORLD_TOUR,
                duration: 3000
            },
            () => console.log(`Reached ${stop.name}`),
            (error) => console.error(`Error at ${stop.name}:`, error)
        );
        
        await animationManager.animateToTarget(zoomTarget);
        await new Promise(resolve => setTimeout(resolve, stop.duration * 1000));
    }
    
    // Return to global view
    await new Promise(resolve => {
        map.flyTo({
            center: [0, 20],
            zoom: 1.5,
            duration: 3000,
            essential: true
        });
        setTimeout(resolve, 3500);
    });
}

/**
 * Get recording options based on current settings
 */
function getRecordingOptions() {
    return new RecordingOptions({
        mode: appState.recordingMode,
        duration: appState.duration > 0 ? appState.duration : undefined,
        videoBitsPerSecond: getQualityBitrate(),
        frameRate: appState.frameRate,
        mimeType: VideoRecorder.getBestMimeType(),
        includeAudio: appState.recordingMode === 'screen' ? appState.includeAudio : false,
        region: appState.recordingMode === 'screen' && appState.useRegionCapture ? appState.recordingRegion : undefined,
        selectRegion: appState.recordingMode === 'screen' && appState.useRegionCapture
    });
}

/**
 * Get bitrate based on quality setting
 */
function getQualityBitrate() {
    switch (appState.quality) {
        case 'low': return 1000000;
        case 'medium': return 2500000;
        case 'high': return 5000000;
        default: return 2500000;
    }
}

/**
 * Handle recording completion
 */
function handleRecordingComplete(result) {
    appState.lastRecordingResult = result;
    appState.isRecording = false;
    appState.isCreatingTour = false;
    
    updateRecordingStatus('completed', 'Recording complete!');
    showRecordingResult(result);
    updateUI();
    
    // Clean up recorder
    if (appState.videoRecorder) {
        appState.videoRecorder.destroy();
        appState.videoRecorder = null;
    }
    
    console.log('✅ Recording completed successfully');
}

/**
 * Handle recording error
 */
function handleRecordingError(error) {
    appState.isRecording = false;
    appState.isCreatingTour = false;
    
    updateRecordingStatus('idle', 'Ready to record');
    showError(error.message || 'Recording failed');
    updateUI();
    
    // Clean up recorder
    if (appState.videoRecorder) {
        appState.videoRecorder.destroy();
        appState.videoRecorder = null;
    }
    
    console.error('❌ Recording failed:', error);
}

/**
 * Update recording status display
 */
function updateRecordingStatus(status, message) {
    const statusElement = document.getElementById('recording-status');
    const textElement = document.getElementById('status-text');
    
    if (statusElement && textElement) {
        statusElement.className = `recording-status ${status}`;
        textElement.textContent = message;
    }
}

/**
 * Show recording result
 */
function showRecordingResult(result) {
    const resultCard = document.getElementById('result-card');
    const resultDetails = document.getElementById('result-details');
    
    if (resultCard && resultDetails) {
        const duration = (result.duration / 1000).toFixed(1);
        const size = (result.size / 1024 / 1024).toFixed(1);
        
        resultDetails.textContent = `${duration}s • ${size}MB • ${result.format}`;
        resultCard.classList.remove('hidden');
    }
}

/**
 * Download recording
 */
function downloadRecording() {
    if (appState.lastRecordingResult) {
        const filename = `mapbox-earth-${Date.now()}.webm`;
        // Use the utility function from video-recorder.js
        const result = appState.lastRecordingResult;
        const a = document.createElement('a');
        a.href = result.downloadUrl;
        a.download = filename;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        console.log('💾 Recording downloaded');
    }
}

/**
 * Show error message
 */
function showError(message) {
    const errorDisplay = document.getElementById('error-display');
    const errorText = document.getElementById('error-text');
    
    if (errorDisplay && errorText) {
        errorText.textContent = message;
        errorDisplay.classList.remove('hidden');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            errorDisplay.classList.add('hidden');
        }, 5000);
    }
}

/**
 * Update region preview
 */
function updateRegionPreview() {
    const x = parseInt(document.getElementById('region-x').value) || 0;
    const y = parseInt(document.getElementById('region-y').value) || 0;
    const width = parseInt(document.getElementById('region-width').value) || 800;
    const height = parseInt(document.getElementById('region-height').value) || 600;
    
    const preview = document.getElementById('region-preview-text');
    if (preview) {
        preview.textContent = `${width} × ${height} at (${x}, ${y})`;
    }
}

/**
 * Show region selector
 */
function showRegionSelector() {
    const selector = document.getElementById('region-selector');
    if (selector) {
        selector.classList.remove('hidden');
    }
}

/**
 * Cancel region selection
 */
function cancelRegionSelection() {
    const selector = document.getElementById('region-selector');
    if (selector) {
        selector.classList.add('hidden');
    }
}

/**
 * Confirm region selection
 */
function confirmRegionSelection() {
    updateRegionPreview();
    cancelRegionSelection();
}

/**
 * Update UI based on current state
 */
function updateUI() {
    // Update mode buttons
    updateModeButtons();
    
    // Update recording mode buttons
    updateRecordingModeButtons();
    
    // Update duration buttons
    updateDurationButtons();
    
    // Update audio button
    updateAudioButton();
    
    // Update capture area option
    updateCaptureAreaOption();
    
    // Update controls visibility
    updateControlsVisibility();
    
    // Update recording button
    updateRecordingButton();
    
    // Update icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

/**
 * Update mode buttons (manual/tour)
 */
function updateModeButtons() {
    const manualBtn = document.getElementById('manual-mode-btn');
    const tourBtn = document.getElementById('tour-mode-btn');
    
    if (manualBtn && tourBtn) {
        if (appState.currentMode === 'manual') {
            manualBtn.className = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-3 gap-1';
            tourBtn.className = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 gap-1';
        } else {
            manualBtn.className = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 gap-1';
            tourBtn.className = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-3 gap-1';
        }
    }
}

/**
 * Update recording mode buttons (canvas/screen)
 */
function updateRecordingModeButtons() {
    const canvasBtn = document.getElementById('canvas-mode-btn');
    const screenBtn = document.getElementById('screen-mode-btn');
    const modeIndicator = document.getElementById('recording-mode-indicator');
    
    if (canvasBtn && screenBtn) {
        if (appState.recordingMode === 'canvas') {
            canvasBtn.className = 'inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 px-3 flex-1 text-xs h-7';
            screenBtn.className = 'inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground px-3 flex-1 text-xs h-7';
        } else {
            canvasBtn.className = 'inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground px-3 flex-1 text-xs h-7';
            screenBtn.className = 'inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 px-3 flex-1 text-xs h-7';
        }
        
        // Update the recording mode indicator
        if (modeIndicator) {
            if (appState.recordingMode === 'canvas') {
                modeIndicator.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-video h-3 w-3">
                        <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"></path>
                        <rect x="2" y="6" width="14" height="12" rx="2"></rect>
                    </svg>
                    Canvas`;
            } else {
                modeIndicator.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-monitor h-3 w-3">
                        <rect width="20" height="14" x="2" y="3" rx="2"></rect>
                        <line x1="8" x2="16" y1="21" y2="21"></line>
                        <line x1="12" x2="12" y1="17" y2="21"></line>
                    </svg>
                    Screen`;
            }
        }
        
        // Disable unsupported modes
        if (!appState.canvasSupported) {
            canvasBtn.disabled = true;
        }
        if (!appState.screenSupported) {
            screenBtn.disabled = true;
        }
    }
    
    // Update help text
    const modeHelp = document.querySelector('.text-xs.text-muted-foreground.mt-1');
    if (modeHelp) {
        if (appState.recordingMode === 'canvas') {
            modeHelp.textContent = 'Map only (higher quality, no popups)';
        } else {
            modeHelp.textContent = 'Full screen (captures everything)';
        }
    }
}

/**
 * Update duration buttons
 */
function updateDurationButtons() {
    const durations = [5000, 10000, 15000, 0];
    durations.forEach(duration => {
        const button = document.querySelector(`button[onclick="setDuration(${duration})"]`);
        if (button) {
            if (appState.duration === duration) {
                button.className = 'inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 px-3 flex-1 text-xs h-7';
            } else {
                button.className = 'inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground px-3 flex-1 text-xs h-7';
            }
        }
    });
}

/**
 * Update audio button
 */
function updateAudioButton() {
    const audioOption = document.getElementById('audio-option');
    const audioBtn = document.getElementById('audio-btn');
    const modeIndicator = document.getElementById('recording-mode-indicator');
    
    if (audioOption && audioBtn) {
        if (appState.recordingMode === 'screen') {
            audioOption.classList.remove('hidden');
            if (appState.includeAudio) {
                audioBtn.className = 'inline-flex items-center justify-center whitespace-nowrap font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md px-3 w-full text-xs h-7';
                audioBtn.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-2 h-3 w-3 mr-1">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                        <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
                    </svg>
                    Include Audio`;
                
                // Update mode indicator to show audio when screen recording with audio
                if (modeIndicator) {
                    modeIndicator.innerHTML = `
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-monitor h-3 w-3">
                            <rect width="20" height="14" x="2" y="3" rx="2"></rect>
                            <line x1="8" x2="16" y1="21" y2="21"></line>
                            <line x1="12" x2="12" y1="17" y2="21"></line>
                        </svg>Screen
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-2 h-3 w-3 ml-1">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                            <path d="m15.54 8.46 5.07 5.07M20.61 8.46l-5.07 5.07"></path>
                        </svg>`;
                }
            } else {
                audioBtn.className = 'inline-flex items-center justify-center whitespace-nowrap font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md px-3 w-full text-xs h-7';
                audioBtn.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-2 h-3 w-3 mr-1">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                        <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
                    </svg>
                    Video Only`;
                
                // Update mode indicator to show just screen when no audio
                if (modeIndicator) {
                    modeIndicator.innerHTML = `
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-monitor h-3 w-3">
                            <rect width="20" height="14" x="2" y="3" rx="2"></rect>
                            <line x1="8" x2="16" y1="21" y2="21"></line>
                            <line x1="12" x2="12" y1="17" y2="21"></line>
                        </svg>Screen`;
                }
            }
        } else {
            audioOption.classList.add('hidden');
        }
    }
}

/**
 * Update capture area option visibility and button state
 */
function updateCaptureAreaOption() {
    const captureAreaOption = document.getElementById('capture-area-option');
    const captureAreaBtn = document.getElementById('capture-area-btn');
    const regionSettings = document.getElementById('region-capture-settings');
    
    if (captureAreaOption && captureAreaBtn) {
        if (appState.recordingMode === 'screen') {
            captureAreaOption.classList.remove('hidden');
            
            if (appState.useRegionCapture) {
                captureAreaBtn.className = 'inline-flex items-center justify-center whitespace-nowrap font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md px-3 w-full text-xs h-7';
                captureAreaBtn.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-settings h-3 w-3 mr-1">
                        <path d="M12.22 2h-.44a2 2 0 0 0-2 2.18l.2 1.46a.5.5 0 0 1-.26.59c-.26.13-.49.29-.7.49l-.22.2a.5.5 0 0 1-.61.01L7.29 6.49a2 2 0 0 0-2.83 0l-.42.42a2 2 0 0 0 0 2.83l.44.9a.5.5 0 0 1-.01.61l-.2.22c-.2.21-.36.44-.49.7a.5.5 0 0 1-.59.26L2.18 11.78a2 2 0 0 0-2.18 2v.44a2 2 0 0 0 2.18 2l1.46.2a.5.5 0 0 1 .59.26c.13.26.29.49.49.7l.2.22a.5.5 0 0 1 .01.61l-.44.9a2 2 0 0 0 0 2.83l.42.42a2 2 0 0 0 2.83 0l.9-.44a.5.5 0 0 1 .61.01l.22.2c.21.2.44.36.7.49a.5.5 0 0 1 .26.59l-.2 1.46a2 2 0 0 0 2 2.18h.44a2 2 0 0 0 2-2.18l-.2-1.46a.5.5 0 0 1 .26-.59c.26-.13.49-.29.7-.49l.22-.2a.5.5 0 0 1 .61-.01l.9.44a2 2 0 0 0 2.83 0l.42-.42a2 2 0 0 0 0-2.83l-.44-.9a.5.5 0 0 1 .01-.61l.2-.22c.2-.21.36-.44.49-.7a.5.5 0 0 1 .59-.26l1.46.2a2 2 0 0 0 2.18-2v-.44a2 2 0 0 0-2.18-2l-1.46-.2a.5.5 0 0 1-.59-.26c-.13-.26-.29-.49-.49-.7l-.2-.22a.5.5 0 0 1-.01-.61l.44-.9a2 2 0 0 0 0-2.83l-.42-.42a2 2 0 0 0-2.83 0l-.9.44a.5.5 0 0 1-.61-.01l-.22-.2c-.21-.2-.44-.36-.7-.49a.5.5 0 0 1-.26-.59l.2-1.46a2 2 0 0 0-2-2.18Z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    Region Mode`;
                if (regionSettings) {
                    regionSettings.classList.remove('hidden');
                    updateRegionDisplayValues();
                }
            } else {
                captureAreaBtn.className = 'inline-flex items-center justify-center whitespace-nowrap font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md px-3 w-full text-xs h-7';
                captureAreaBtn.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-settings h-3 w-3 mr-1">
                        <path d="M12.22 2h-.44a2 2 0 0 0-2 2.18l.2 1.46a.5.5 0 0 1-.26.59c-.26.13-.49.29-.7.49l-.22.2a.5.5 0 0 1-.61.01L7.29 6.49a2 2 0 0 0-2.83 0l-.42.42a2 2 0 0 0 0 2.83l.44.9a.5.5 0 0 1-.01.61l-.2.22c-.2.21-.36.44-.49.7a.5.5 0 0 1-.59.26L2.18 11.78a2 2 0 0 0-2.18 2v.44a2 2 0 0 0 2.18 2l1.46.2a.5.5 0 0 1 .59.26c.13.26.29.49.49.7l.2.22a.5.5 0 0 1 .01.61l-.44.9a2 2 0 0 0 0 2.83l.42.42a2 2 0 0 0 2.83 0l.9-.44a.5.5 0 0 1 .61.01l.22.2c.21.2.44.36.7.49a.5.5 0 0 1 .26.59l-.2 1.46a2 2 0 0 0 2 2.18h.44a2 2 0 0 0 2-2.18l-.2-1.46a.5.5 0 0 1 .26-.59c.26-.13.49-.29.7-.49l.22-.2a.5.5 0 0 1 .61-.01l.9.44a2 2 0 0 0 2.83 0l.42-.42a2 2 0 0 0 0-2.83l-.44-.9a.5.5 0 0 1 .01-.61l.2-.22c.2-.21.36-.44.49-.7a.5.5 0 0 1 .59-.26l1.46.2a2 2 0 0 0 2.18-2v-.44a2 2 0 0 0-2.18-2l-1.46-.2a.5.5 0 0 1-.59-.26c-.13-.26-.29-.49-.49-.7l-.2-.22a.5.5 0 0 1-.01-.61l.44-.9a2 2 0 0 0 0-2.83l-.42-.42a2 2 0 0 0-2.83 0l-.9.44a.5.5 0 0 1-.61-.01l-.22-.2c-.21-.2-.44-.36-.7-.49a.5.5 0 0 1-.26-.59l.2-1.46a2 2 0 0 0-2-2.18Z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    Full Screen`;
                if (regionSettings) {
                    regionSettings.classList.add('hidden');
                }
            }
        } else {
            captureAreaOption.classList.add('hidden');
        }
    }
}

/**
 * Update region display values from app state
 */
function updateRegionDisplayValues() {
    const regionXDisplay = document.getElementById('region-x-display');
    const regionYDisplay = document.getElementById('region-y-display');
    const regionWidthDisplay = document.getElementById('region-width-display');
    const regionHeightDisplay = document.getElementById('region-height-display');
    const previewSummary = document.getElementById('region-preview-summary');
    
    if (regionXDisplay) regionXDisplay.value = Math.round(appState.recordingRegion.x);
    if (regionYDisplay) regionYDisplay.value = Math.round(appState.recordingRegion.y);
    if (regionWidthDisplay) regionWidthDisplay.value = Math.round(appState.recordingRegion.width);
    if (regionHeightDisplay) regionHeightDisplay.value = Math.round(appState.recordingRegion.height);
    
    if (previewSummary) {
        previewSummary.textContent = `${Math.round(appState.recordingRegion.width)} × ${Math.round(appState.recordingRegion.height)} at (${Math.round(appState.recordingRegion.x)}, ${Math.round(appState.recordingRegion.y)})`;
    }
}

/**
 * Toggle audio recording for screen mode
 */
function toggleAudio() {
    appState.includeAudio = !appState.includeAudio;
    updateUI();
}

/**
 * Toggle capture area mode for screen recording
 */
function toggleCaptureArea() {
    appState.useRegionCapture = !appState.useRegionCapture;
    updateUI();
}

/**
 * Open region selector for screen recording
 */
function selectRegionArea() {
    if (!window.RegionSelector) {
        console.error('RegionSelector not loaded');
        return;
    }

    const regionSelector = new window.RegionSelector();
    
    // Open with current region settings
    regionSelector.open(
        appState.recordingRegion,
        (selectedRegion) => {
            // Update app state with selected region
            appState.recordingRegion = selectedRegion;
            
            // Update UI display fields
            const regionXDisplay = document.getElementById('region-x-display');
            const regionYDisplay = document.getElementById('region-y-display');
            const regionWidthDisplay = document.getElementById('region-width-display');
            const regionHeightDisplay = document.getElementById('region-height-display');
            
            if (regionXDisplay) regionXDisplay.value = Math.round(selectedRegion.x);
            if (regionYDisplay) regionYDisplay.value = Math.round(selectedRegion.y);
            if (regionWidthDisplay) regionWidthDisplay.value = Math.round(selectedRegion.width);
            if (regionHeightDisplay) regionHeightDisplay.value = Math.round(selectedRegion.height);
            
            console.log('Region selected:', selectedRegion);
        },
        () => {
            console.log('Region selection cancelled');
        }
    );
}

/**
 * Cancel region selection
 */
function cancelRegionSelection() {
    document.getElementById('region-selector').classList.add('hidden');
}

/**
 * Confirm region selection
 */
function confirmRegionSelection() {
    const regionX = document.getElementById('region-x');
    const regionY = document.getElementById('region-y');
    const regionWidth = document.getElementById('region-width');
    const regionHeight = document.getElementById('region-height');
    
    if (regionX && regionY && regionWidth && regionHeight) {
        appState.recordingRegion = {
            x: Math.max(0, parseInt(regionX.value) || 0),
            y: Math.max(0, parseInt(regionY.value) || 0),
            width: Math.max(100, parseInt(regionWidth.value) || 800),
            height: Math.max(100, parseInt(regionHeight.value) || 600)
        };
        
        updateRegionDisplayValues();
        document.getElementById('region-selector-overlay').classList.add('hidden');
    }
}

/**
 * Update region preview in selector
 */
function updateRegionPreview() {
    const regionX = document.getElementById('region-x');
    const regionY = document.getElementById('region-y');
    const regionWidth = document.getElementById('region-width');
    const regionHeight = document.getElementById('region-height');
    const previewText = document.getElementById('region-preview-text');
    
    if (regionX && regionY && regionWidth && regionHeight && previewText) {
        const x = parseInt(regionX.value) || 0;
        const y = parseInt(regionY.value) || 0;
        const width = parseInt(regionWidth.value) || 800;
        const height = parseInt(regionHeight.value) || 600;
        
        previewText.textContent = `${width} × ${height} at (${x}, ${y})`;
    }
}

/**
 * Update controls visibility
 */
function updateControlsVisibility() {
    const manualControls = document.getElementById('manual-controls');
    const tourControls = document.getElementById('tour-controls');
    
    if (manualControls && tourControls) {
        if (appState.currentMode === 'manual') {
            manualControls.classList.remove('hidden');
            tourControls.classList.add('hidden');
        } else {
            manualControls.classList.add('hidden');
            tourControls.classList.remove('hidden');
        }
    }
}

/**
 * Update recording button
 */
function updateRecordingButton() {
    const recordBtn = document.getElementById('record-btn');
    const tourBtn = document.getElementById('tour-record-btn');
    
    if (recordBtn) {
        if (appState.isRecording) {
            recordBtn.className = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-destructive text-destructive-foreground hover:bg-destructive/90 h-9 px-3';
            recordBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-square h-3 w-3 mr-1"><rect width="18" height="18" x="3" y="3" rx="2"></rect></svg>Stop Recording';
        } else {
            recordBtn.className = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-3';
            recordBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play h-3 w-3 mr-1"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>Start Recording';
        }
        recordBtn.disabled = appState.isCreatingTour;
    }
    
    if (tourBtn) {
        if (appState.isCreatingTour) {
            tourBtn.innerHTML = '<i data-lucide="loader"></i> Recording...';
            tourBtn.disabled = true;
        } else {
            tourBtn.innerHTML = '<i data-lucide="play"></i> Start Tour';
            tourBtn.disabled = appState.isRecording;
        }
    }
}

// Make functions globally available
window.toggleRecorderPanel = toggleRecorderPanel;
window.setRecordingMode = setRecordingMode;
window.setMode = setMode;
window.toggleAudio = toggleAudio;
window.setDuration = setDuration;
window.updateQuality = updateQuality;
window.updateFrameRate = updateFrameRate;
window.updatePreset = updatePreset;
window.toggleRecording = toggleRecording;
window.startWorldTour = startWorldTour;
window.downloadRecording = downloadRecording;
window.showRegionSelector = showRegionSelector;
window.cancelRegionSelection = cancelRegionSelection;
window.confirmRegionSelection = confirmRegionSelection;
window.toggleAudio = toggleAudio;
window.toggleCaptureArea = toggleCaptureArea;
window.selectRegionArea = selectRegionArea;

/**
 * Initialize region selector input listeners
 */
function initializeRegionSelector() {
    const regionInputs = ['region-x', 'region-y', 'region-width', 'region-height'];
    regionInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', updateRegionPreview);
        }
    });
}