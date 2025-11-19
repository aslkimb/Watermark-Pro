
import React, { useRef, useEffect, useState } from 'react';
import { ProcessedFile, WatermarkLayer } from '../types';
import { drawComposite } from '../services/mediaProcessor';

interface MediaPreviewProps {
  file: ProcessedFile | null;
  layers: WatermarkLayer[];
  imageMap: Record<string, HTMLImageElement>;
}

const MediaPreview: React.FC<MediaPreviewProps> = ({ file, layers, imageMap }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Setup video element if needed
  useEffect(() => {
    if (file?.type === 'video') {
      const vid = document.createElement('video');
      vid.src = file.previewUrl;
      vid.muted = true;
      vid.loop = true;
      vid.play().catch(e => console.warn("Autoplay blocked", e));
      videoRef.current = vid;
      return () => {
        vid.pause();
        vid.remove();
        videoRef.current = null;
      };
    } else {
      videoRef.current = null;
    }
  }, [file]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !file) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const render = () => {
      if (file.type === 'image') {
        const img = new Image();
        img.src = file.previewUrl;
        if (img.complete) {
            drawFrame(img);
        } else {
            img.onload = () => drawFrame(img);
        }
      } else if (file.type === 'video' && videoRef.current) {
        const vid = videoRef.current;
        if (vid.readyState >= 2) {
            drawFrame(vid);
        }
        animationId = requestAnimationFrame(render);
      }
    };

    const drawFrame = (source: HTMLImageElement | HTMLVideoElement) => {
      const srcW = (source as any).naturalWidth || (source as any).videoWidth;
      const srcH = (source as any).naturalHeight || (source as any).videoHeight;

      const containerW = container.clientWidth;
      const containerH = container.clientHeight;
      
      // Fit logic
      const aspect = srcW / srcH;
      let drawH = containerH;
      if (containerW / aspect < containerH) {
         // Width limited
      }
      
      if (canvas.width !== srcW || canvas.height !== srcH) {
        canvas.width = srcW;
        canvas.height = srcH;
      }

      // Draw Source
      ctx.clearRect(0, 0, srcW, srcH);
      ctx.drawImage(source, 0, 0, srcW, srcH);

      // Draw Layers
      drawComposite(ctx, srcW, srcH, layers, imageMap);
    };

    render();

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [file, layers, imageMap]);

  if (!file) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400 dark:text-slate-600">
        <p>No file selected</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full flex items-center justify-center bg-slate-200 dark:bg-slate-950/50 overflow-hidden p-4 transition-colors duration-300">
      <canvas 
        ref={canvasRef} 
        className="max-w-full max-h-full shadow-2xl shadow-black/20 dark:shadow-black/50"
        style={{ objectFit: 'contain' }}
      />
    </div>
  );
};

export default MediaPreview;