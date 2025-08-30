'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { RecordingRegion } from '@/lib/video-recorder';
import { X, Check, Move, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RegionSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (region: RecordingRegion) => void;
  initialRegion?: RecordingRegion;
  className?: string;
}

interface DragState {
  isDragging: boolean;
  isResizing: boolean;
  startX: number;
  startY: number;
  startRegion: RecordingRegion;
  resizeHandle?: 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w';
}

export function RegionSelector({
  isOpen,
  onClose,
  onConfirm,
  initialRegion,
  className
}: RegionSelectorProps) {
  const [region, setRegion] = useState<RecordingRegion>(
    initialRegion || {
      x: typeof window !== 'undefined' ? window.screen.width * 0.25 : 0,
      y: typeof window !== 'undefined' ? window.screen.height * 0.25 : 0,
      width: typeof window !== 'undefined' ? window.screen.width * 0.5 : 800,
      height: typeof window !== 'undefined' ? window.screen.height * 0.5 : 600
    }
  );

  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    isResizing: false,
    startX: 0,
    startY: 0,
    startRegion: region
  });

  const overlayRef = useRef<HTMLDivElement>(null);

  // Handle mouse down on region
  const handleMouseDown = useCallback((e: React.MouseEvent, type: 'move' | 'resize', handle?: string) => {
    e.preventDefault();
    e.stopPropagation();

    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect) return;

    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    setDragState({
      isDragging: type === 'move',
      isResizing: type === 'resize',
      startX: clientX,
      startY: clientY,
      startRegion: { ...region },
      resizeHandle: handle as any
    });
  }, [region]);

  // Handle mouse move
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!dragState.isDragging && !dragState.isResizing) return;

    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect) return;

    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;
    const deltaX = clientX - dragState.startX;
    const deltaY = clientY - dragState.startY;

    if (dragState.isDragging) {
      // Move the entire region
      const newX = Math.max(0, Math.min(
        window.innerWidth - dragState.startRegion.width,
        dragState.startRegion.x + deltaX
      ));
      const newY = Math.max(0, Math.min(
        window.innerHeight - dragState.startRegion.height,
        dragState.startRegion.y + deltaY
      ));

      setRegion(prev => ({
        ...prev,
        x: newX,
        y: newY
      }));
    } else if (dragState.isResizing) {
      // Resize the region based on the handle
      const { startRegion, resizeHandle } = dragState;
      let newRegion = { ...startRegion };

      switch (resizeHandle) {
        case 'nw': // Top-left
          newRegion.x = Math.max(0, startRegion.x + deltaX);
          newRegion.y = Math.max(0, startRegion.y + deltaY);
          newRegion.width = Math.max(100, startRegion.width - deltaX);
          newRegion.height = Math.max(100, startRegion.height - deltaY);
          break;
        case 'ne': // Top-right
          newRegion.y = Math.max(0, startRegion.y + deltaY);
          newRegion.width = Math.max(100, startRegion.width + deltaX);
          newRegion.height = Math.max(100, startRegion.height - deltaY);
          break;
        case 'sw': // Bottom-left
          newRegion.x = Math.max(0, startRegion.x + deltaX);
          newRegion.width = Math.max(100, startRegion.width - deltaX);
          newRegion.height = Math.max(100, startRegion.height + deltaY);
          break;
        case 'se': // Bottom-right
          newRegion.width = Math.max(100, startRegion.width + deltaX);
          newRegion.height = Math.max(100, startRegion.height + deltaY);
          break;
        case 'n': // Top
          newRegion.y = Math.max(0, startRegion.y + deltaY);
          newRegion.height = Math.max(100, startRegion.height - deltaY);
          break;
        case 's': // Bottom
          newRegion.height = Math.max(100, startRegion.height + deltaY);
          break;
        case 'w': // Left
          newRegion.x = Math.max(0, startRegion.x + deltaX);
          newRegion.width = Math.max(100, startRegion.width - deltaX);
          break;
        case 'e': // Right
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

      setRegion(newRegion);
    }
  }, [dragState]);

  // Handle mouse up
  const handleMouseUp = useCallback(() => {
    setDragState({
      isDragging: false,
      isResizing: false,
      startX: 0,
      startY: 0,
      startRegion: region
    });
  }, [region]);

  // Attach global mouse events
  useEffect(() => {
    if (dragState.isDragging || dragState.isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [dragState.isDragging, dragState.isResizing, handleMouseMove, handleMouseUp]);

  // Reset to default region
  const resetRegion = () => {
    setRegion({
      x: typeof window !== 'undefined' ? window.screen.width * 0.25 : 0,
      y: typeof window !== 'undefined' ? window.screen.height * 0.25 : 0,
      width: typeof window !== 'undefined' ? window.screen.width * 0.5 : 800,
      height: typeof window !== 'undefined' ? window.screen.height * 0.5 : 600
    });
  };

  if (!isOpen) return null;

  const ResizeHandle = ({ 
    position, 
    cursor, 
    className: handleClassName 
  }: { 
    position: string; 
    cursor: string;
    className?: string; 
  }) => (
    <div
      className={cn(
        "absolute bg-blue-500 hover:bg-blue-600 transition-colors",
        handleClassName
      )}
      style={{ cursor }}
      onMouseDown={(e) => handleMouseDown(e, 'resize', position)}
    />
  );

  return (
    <div 
      ref={overlayRef}
      className={cn(
        "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm",
        className
      )}
      onClick={onClose}
    >
      {/* Selection Region */}
      <div
        className="absolute border-2 border-blue-500 bg-blue-500/10"
        style={{
          left: region.x,
          top: region.y,
          width: region.width,
          height: region.height
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Move Handle (center) */}
        <div
          className="absolute inset-0 cursor-move flex items-center justify-center"
          onMouseDown={(e) => handleMouseDown(e, 'move')}
        >
          <div className="bg-blue-500 text-white px-2 py-1 rounded text-xs flex items-center gap-1 opacity-80 hover:opacity-100">
            <Move className="h-3 w-3" />
            Drag to move
          </div>
        </div>

        {/* Corner Handles */}
        <ResizeHandle 
          position="nw" 
          cursor="nw-resize"
          className="w-3 h-3 -top-1 -left-1 rounded-tl"
        />
        <ResizeHandle 
          position="ne" 
          cursor="ne-resize"
          className="w-3 h-3 -top-1 -right-1 rounded-tr"
        />
        <ResizeHandle 
          position="sw" 
          cursor="sw-resize"
          className="w-3 h-3 -bottom-1 -left-1 rounded-bl"
        />
        <ResizeHandle 
          position="se" 
          cursor="se-resize"
          className="w-3 h-3 -bottom-1 -right-1 rounded-br"
        />

        {/* Edge Handles */}
        <ResizeHandle 
          position="n" 
          cursor="n-resize"
          className="w-16 h-1 -top-0.5 left-1/2 -translate-x-1/2"
        />
        <ResizeHandle 
          position="s" 
          cursor="s-resize"
          className="w-16 h-1 -bottom-0.5 left-1/2 -translate-x-1/2"
        />
        <ResizeHandle 
          position="w" 
          cursor="w-resize"
          className="w-1 h-16 -left-0.5 top-1/2 -translate-y-1/2"
        />
        <ResizeHandle 
          position="e" 
          cursor="e-resize"
          className="w-1 h-16 -right-0.5 top-1/2 -translate-y-1/2"
        />

        {/* Region Info */}
        <div className="absolute -top-8 left-0 bg-white rounded px-2 py-1 text-xs text-gray-700 shadow-lg">
          {Math.round(region.width)} × {Math.round(region.height)} at ({Math.round(region.x)}, {Math.round(region.y)})
        </div>
      </div>

      {/* Control Buttons */}
      <div 
        className="fixed top-4 right-4 flex gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <Button
          variant="outline"
          size="sm"
          onClick={resetRegion}
          className="bg-white/90 hover:bg-white"
        >
          <RotateCcw className="h-4 w-4 mr-1" />
          Reset
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={onClose}
          className="bg-white/90 hover:bg-white"
        >
          <X className="h-4 w-4" />
        </Button>
        
        <Button
          size="sm"
          onClick={() => onConfirm(region)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Check className="h-4 w-4 mr-1" />
          Confirm
        </Button>
      </div>

      {/* Instructions */}
      <div 
        className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-white/90 rounded-lg px-4 py-2 text-sm text-gray-700 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center">
          <div className="font-medium mb-1">Select Recording Region</div>
          <div className="text-xs space-y-1">
            <div>• Drag the blue area to move</div>
            <div>• Drag corners/edges to resize</div>
            <div>• Click outside to cancel</div>
          </div>
        </div>
      </div>
    </div>
  );
}