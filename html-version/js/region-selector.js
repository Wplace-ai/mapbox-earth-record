/**
 * Interactive Region Selector
 * Similar to NextJS version with draggable region selection
 */

class RegionSelector {
    constructor() {
        this.isOpen = false;
        this.region = {
            x: window.screen.width * 0.25,
            y: window.screen.height * 0.25,
            width: window.screen.width * 0.5,
            height: window.screen.height * 0.5
        };
        this.dragState = {
            isDragging: false,
            isResizing: false,
            startX: 0,
            startY: 0,
            startRegion: { ...this.region },
            resizeHandle: null
        };
        this.overlay = null;
        this.regionElement = null;
        this.onConfirm = null;
        this.onClose = null;
        
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleMouseUp = this.handleMouseUp.bind(this);
    }

    open(initialRegion = null, onConfirm = null, onClose = null) {
        if (initialRegion) {
            this.region = { ...initialRegion };
        }
        this.onConfirm = onConfirm;
        this.onClose = onClose;
        this.isOpen = true;
        this.createOverlay();
    }

    close() {
        this.isOpen = false;
        if (this.overlay) {
            document.body.removeChild(this.overlay);
            this.overlay = null;
            this.regionElement = null;
        }
        this.removeDragListeners();
        if (this.onClose) {
            this.onClose();
        }
    }

    createOverlay() {
        // Create main overlay
        this.overlay = document.createElement('div');
        this.overlay.className = 'region-selector-overlay';
        this.overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.5);
            backdrop-filter: blur(2px);
            z-index: 9999;
            cursor: default;
        `;

        // Close on overlay click
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) {
                this.close();
            }
        });

        // Create selection region
        this.regionElement = document.createElement('div');
        this.regionElement.className = 'region-selection';
        this.regionElement.style.cssText = `
            position: absolute;
            border: 2px solid #3b82f6;
            background: rgba(59, 130, 246, 0.1);
            left: ${this.region.x}px;
            top: ${this.region.y}px;
            width: ${this.region.width}px;
            height: ${this.region.height}px;
            cursor: move;
        `;

        // Prevent event bubbling
        this.regionElement.addEventListener('click', (e) => e.stopPropagation());

        // Add move handle
        const moveHandle = document.createElement('div');
        moveHandle.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #3b82f6;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            opacity: 0.8;
            pointer-events: none;
            user-select: none;
        `;
        moveHandle.textContent = 'Drag to move';

        // Add resize handles
        const handles = [
            { pos: 'nw', cursor: 'nw-resize', style: 'top: -4px; left: -4px;' },
            { pos: 'ne', cursor: 'ne-resize', style: 'top: -4px; right: -4px;' },
            { pos: 'sw', cursor: 'sw-resize', style: 'bottom: -4px; left: -4px;' },
            { pos: 'se', cursor: 'se-resize', style: 'bottom: -4px; right: -4px;' },
            { pos: 'n', cursor: 'n-resize', style: 'top: -4px; left: 50%; transform: translateX(-50%); width: 64px;' },
            { pos: 's', cursor: 's-resize', style: 'bottom: -4px; left: 50%; transform: translateX(-50%); width: 64px;' },
            { pos: 'w', cursor: 'w-resize', style: 'left: -4px; top: 50%; transform: translateY(-50%); height: 64px;' },
            { pos: 'e', cursor: 'e-resize', style: 'right: -4px; top: 50%; transform: translateY(-50%); height: 64px;' }
        ];

        handles.forEach(handle => {
            const resizeHandle = document.createElement('div');
            resizeHandle.className = `resize-handle resize-${handle.pos}`;
            resizeHandle.style.cssText = `
                position: absolute;
                background: #3b82f6;
                width: 8px;
                height: 8px;
                cursor: ${handle.cursor};
                ${handle.style}
            `;
            
            resizeHandle.addEventListener('mousedown', (e) => this.handleMouseDown(e, 'resize', handle.pos));
            this.regionElement.appendChild(resizeHandle);
        });

        // Add info display
        const infoDisplay = document.createElement('div');
        infoDisplay.className = 'region-info';
        infoDisplay.style.cssText = `
            position: absolute;
            top: -32px;
            left: 0;
            background: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            color: #374151;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            white-space: nowrap;
        `;
        this.updateInfoDisplay(infoDisplay);

        // Add move listener to region
        this.regionElement.addEventListener('mousedown', (e) => {
            if (!e.target.classList.contains('resize-handle')) {
                this.handleMouseDown(e, 'move');
            }
        });

        this.regionElement.appendChild(moveHandle);
        this.regionElement.appendChild(infoDisplay);
        this.overlay.appendChild(this.regionElement);

        // Create control buttons
        this.createControlButtons();

        // Create instructions
        this.createInstructions();

        document.body.appendChild(this.overlay);
    }

    createControlButtons() {
        const controls = document.createElement('div');
        controls.style.cssText = `
            position: fixed;
            top: 16px;
            right: 16px;
            display: flex;
            gap: 8px;
            z-index: 10000;
        `;

        // Reset button
        const resetBtn = document.createElement('button');
        resetBtn.textContent = '↺ Reset';
        resetBtn.style.cssText = `
            background: rgba(255,255,255,0.9);
            border: 1px solid #d1d5db;
            border-radius: 6px;
            padding: 6px 12px;
            font-size: 12px;
            cursor: pointer;
        `;
        resetBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.resetRegion();
        });

        // Cancel button
        const cancelBtn = document.createElement('button');
        cancelBtn.textContent = '✕';
        cancelBtn.style.cssText = `
            background: rgba(255,255,255,0.9);
            border: 1px solid #d1d5db;
            border-radius: 6px;
            padding: 6px 12px;
            font-size: 12px;
            cursor: pointer;
        `;
        cancelBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.close();
        });

        // Confirm button
        const confirmBtn = document.createElement('button');
        confirmBtn.textContent = '✓ Confirm';
        confirmBtn.style.cssText = `
            background: #3b82f6;
            color: white;
            border: none;
            border-radius: 6px;
            padding: 6px 12px;
            font-size: 12px;
            cursor: pointer;
        `;
        confirmBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (this.onConfirm) {
                this.onConfirm(this.region);
            }
            this.close();
        });

        controls.appendChild(resetBtn);
        controls.appendChild(cancelBtn);
        controls.appendChild(confirmBtn);
        this.overlay.appendChild(controls);
    }

    createInstructions() {
        const instructions = document.createElement('div');
        instructions.style.cssText = `
            position: fixed;
            bottom: 16px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255,255,255,0.9);
            border-radius: 8px;
            padding: 12px 16px;
            font-size: 14px;
            color: #374151;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            text-align: center;
        `;
        
        instructions.innerHTML = `
            <div style="font-weight: 500; margin-bottom: 8px;">Select Recording Region</div>
            <div style="font-size: 12px; line-height: 1.4;">
                <div>• Drag the blue area to move</div>
                <div>• Drag corners/edges to resize</div>
                <div>• Click outside to cancel</div>
            </div>
        `;

        instructions.addEventListener('click', (e) => e.stopPropagation());
        this.overlay.appendChild(instructions);
    }

    handleMouseDown(e, type, handle = null) {
        e.preventDefault();
        e.stopPropagation();

        const rect = this.overlay.getBoundingClientRect();
        const clientX = e.clientX - rect.left;
        const clientY = e.clientY - rect.top;

        this.dragState = {
            isDragging: type === 'move',
            isResizing: type === 'resize',
            startX: clientX,
            startY: clientY,
            startRegion: { ...this.region },
            resizeHandle: handle
        };

        this.addDragListeners();
    }

    handleMouseMove(e) {
        if (!this.dragState.isDragging && !this.dragState.isResizing) return;

        const rect = this.overlay.getBoundingClientRect();
        const clientX = e.clientX - rect.left;
        const clientY = e.clientY - rect.top;
        const deltaX = clientX - this.dragState.startX;
        const deltaY = clientY - this.dragState.startY;

        if (this.dragState.isDragging) {
            this.handleMove(deltaX, deltaY);
        } else if (this.dragState.isResizing) {
            this.handleResize(deltaX, deltaY);
        }

        this.updateRegionElement();
    }

    handleMove(deltaX, deltaY) {
        const newX = Math.max(0, Math.min(
            window.innerWidth - this.dragState.startRegion.width,
            this.dragState.startRegion.x + deltaX
        ));
        const newY = Math.max(0, Math.min(
            window.innerHeight - this.dragState.startRegion.height,
            this.dragState.startRegion.y + deltaY
        ));

        this.region.x = newX;
        this.region.y = newY;
    }

    handleResize(deltaX, deltaY) {
        const { startRegion, resizeHandle } = this.dragState;
        let newRegion = { ...startRegion };

        switch (resizeHandle) {
            case 'nw':
                newRegion.x = Math.max(0, startRegion.x + deltaX);
                newRegion.y = Math.max(0, startRegion.y + deltaY);
                newRegion.width = Math.max(100, startRegion.width - deltaX);
                newRegion.height = Math.max(100, startRegion.height - deltaY);
                break;
            case 'ne':
                newRegion.y = Math.max(0, startRegion.y + deltaY);
                newRegion.width = Math.max(100, startRegion.width + deltaX);
                newRegion.height = Math.max(100, startRegion.height - deltaY);
                break;
            case 'sw':
                newRegion.x = Math.max(0, startRegion.x + deltaX);
                newRegion.width = Math.max(100, startRegion.width - deltaX);
                newRegion.height = Math.max(100, startRegion.height + deltaY);
                break;
            case 'se':
                newRegion.width = Math.max(100, startRegion.width + deltaX);
                newRegion.height = Math.max(100, startRegion.height + deltaY);
                break;
            case 'n':
                newRegion.y = Math.max(0, startRegion.y + deltaY);
                newRegion.height = Math.max(100, startRegion.height - deltaY);
                break;
            case 's':
                newRegion.height = Math.max(100, startRegion.height + deltaY);
                break;
            case 'w':
                newRegion.x = Math.max(0, startRegion.x + deltaX);
                newRegion.width = Math.max(100, startRegion.width - deltaX);
                break;
            case 'e':
                newRegion.width = Math.max(100, startRegion.width + deltaX);
                break;
        }

        // Ensure region stays within bounds
        if (newRegion.x + newRegion.width > window.innerWidth) {
            newRegion.width = window.innerWidth - newRegion.x;
        }
        if (newRegion.y + newRegion.height > window.innerHeight) {
            newRegion.height = window.innerHeight - newRegion.y;
        }

        this.region = newRegion;
    }

    handleMouseUp() {
        this.dragState = {
            isDragging: false,
            isResizing: false,
            startX: 0,
            startY: 0,
            startRegion: this.region,
            resizeHandle: null
        };
        this.removeDragListeners();
    }

    updateRegionElement() {
        if (!this.regionElement) return;

        this.regionElement.style.left = `${this.region.x}px`;
        this.regionElement.style.top = `${this.region.y}px`;
        this.regionElement.style.width = `${this.region.width}px`;
        this.regionElement.style.height = `${this.region.height}px`;

        // Update info display
        const infoDisplay = this.regionElement.querySelector('.region-info');
        if (infoDisplay) {
            this.updateInfoDisplay(infoDisplay);
        }
    }

    updateInfoDisplay(infoDisplay) {
        infoDisplay.textContent = `${Math.round(this.region.width)} × ${Math.round(this.region.height)} at (${Math.round(this.region.x)}, ${Math.round(this.region.y)})`;
    }

    resetRegion() {
        this.region = {
            x: window.innerWidth * 0.25,
            y: window.innerHeight * 0.25,
            width: window.innerWidth * 0.5,
            height: window.innerHeight * 0.5
        };
        this.updateRegionElement();
    }

    addDragListeners() {
        document.addEventListener('mousemove', this.handleMouseMove);
        document.addEventListener('mouseup', this.handleMouseUp);
    }

    removeDragListeners() {
        document.removeEventListener('mousemove', this.handleMouseMove);
        document.removeEventListener('mouseup', this.handleMouseUp);
    }
}

// Export for global use
window.RegionSelector = RegionSelector;