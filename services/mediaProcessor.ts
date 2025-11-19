import { WatermarkLayer, WatermarkType, PositionAnchor } from '../types';

export const drawComposite = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  layers: WatermarkLayer[],
  imageMap: Record<string, HTMLImageElement>
) => {
  layers.forEach(layer => {
    if (layer.isVisible) {
      drawLayer(ctx, width, height, layer, imageMap[layer.id] || null);
    }
  });
};

const drawLayer = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  settings: WatermarkLayer,
  imageElement: HTMLImageElement | null
) => {
  ctx.save();
  ctx.globalAlpha = settings.opacity;

  if (settings.type === WatermarkType.TEXT) {
    const finalFontSize = settings.fontSize * settings.textScale;
    ctx.font = `${settings.fontWeight} ${finalFontSize}px ${settings.fontFamily}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    const metrics = ctx.measureText(settings.text);
    const textWidth = metrics.width;
    const textHeight = finalFontSize; 

    if (settings.anchor === PositionAnchor.TILED) {
      drawTiled(ctx, width, height, settings, (x, y) => {
        drawTextAt(ctx, settings, 0, 0);
      });
    } else {
      const { x, y } = calculatePosition(width, height, textWidth, textHeight, settings);
      ctx.translate(x, y);
      ctx.rotate((settings.rotate * Math.PI) / 180);
      drawTextAt(ctx, settings, 0, 0);
    }

  } else if (settings.type === WatermarkType.IMAGE && imageElement) {
    const imgWidth = imageElement.naturalWidth * settings.imageScale;
    const imgHeight = imageElement.naturalHeight * settings.imageScale;

    if (settings.anchor === PositionAnchor.TILED) {
       drawTiled(ctx, width, height, settings, () => {
         ctx.drawImage(imageElement, -imgWidth / 2, -imgHeight / 2, imgWidth, imgHeight);
       });
    } else {
      const { x, y } = calculatePosition(width, height, imgWidth, imgHeight, settings);
      ctx.translate(x, y);
      ctx.rotate((settings.rotate * Math.PI) / 180);
      ctx.drawImage(imageElement, -imgWidth / 2, -imgHeight / 2, imgWidth, imgHeight);
    }

  } else if (settings.type === WatermarkType.FRAME) {
    drawFrame(ctx, width, height, settings);
  }

  ctx.restore();
};

const drawFrame = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  settings: WatermarkLayer
) => {
    const {
      frameColor,
      frameThickness,
      framePadding,
      frameCornerRadius,
      frameStyle,
      frameDashWidth,
      frameDashGap,
      frameInnerStroke,
      frameInnerStrokeWidth,
      frameInnerStrokeColor,
      frameInnerStrokeGap
    } = settings;

    // --- 1. Draw Outer Frame ---
    const halfThick = frameThickness / 2;
    const x = framePadding + halfThick;
    const y = framePadding + halfThick;
    const w = width - (framePadding * 2) - frameThickness;
    const h = height - (framePadding * 2) - frameThickness;

    if (w > 0 && h > 0) {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = frameThickness;
      setLineStyle(ctx, frameStyle, frameDashWidth, frameDashGap);
      
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(x, y, w, h, frameCornerRadius);
      } else {
        ctx.rect(x, y, w, h);
      }
      ctx.stroke();
    }

    // --- 2. Draw Inner Frame (if enabled) ---
    if (frameInnerStroke) {
      const outerEdgeOffset = framePadding + frameThickness; 
      const innerOffset = outerEdgeOffset + frameInnerStrokeGap + (frameInnerStrokeWidth / 2);
      
      const ix = innerOffset;
      const iy = innerOffset;
      const iw = width - (innerOffset * 2);
      const ih = height - (innerOffset * 2);
      
      // Inner radius needs to be smaller to look parallel, or 0 if it gets too small
      const innerRadius = Math.max(0, frameCornerRadius - frameThickness - frameInnerStrokeGap);

      if (iw > 0 && ih > 0) {
        ctx.strokeStyle = frameInnerStrokeColor;
        ctx.lineWidth = frameInnerStrokeWidth;
        // We typically use the same style for inner, or solid? Let's assume same style for consistency or solid.
        // Let's inherit style but maybe adjust dash if needed. For now, inherit.
        setLineStyle(ctx, frameStyle, frameDashWidth, frameDashGap);

        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(ix, iy, iw, ih, innerRadius);
        } else {
          ctx.rect(ix, iy, iw, ih);
        }
        ctx.stroke();
      }
    }
};

const setLineStyle = (ctx: CanvasRenderingContext2D, style: string, dashW: number, gap: number) => {
  if (style === 'dashed') {
    ctx.setLineDash([dashW, gap]);
    ctx.lineCap = 'butt';
  } else if (style === 'dotted') {
    ctx.setLineDash([0, gap]);
    ctx.lineCap = 'round';
  } else {
    ctx.setLineDash([]);
    ctx.lineCap = 'butt';
  }
};

const drawTextAt = (
  ctx: CanvasRenderingContext2D,
  settings: WatermarkLayer,
  x: number,
  y: number
) => {
  if (settings.textOutlineWidth > 0) {
    ctx.strokeStyle = settings.textOutlineColor;
    ctx.lineWidth = settings.textOutlineWidth;
    ctx.strokeText(settings.text, x, y);
  }
  ctx.fillStyle = settings.textColor;
  ctx.fillText(settings.text, x, y);
};

const calculatePosition = (
  containerW: number,
  containerH: number,
  contentW: number,
  contentH: number,
  settings: WatermarkLayer
) => {
  let x = 0;
  let y = 0;
  const { marginX, marginY } = settings;

  switch (settings.anchor) {
    case PositionAnchor.TOP_LEFT: x = marginX; y = marginY; break;
    case PositionAnchor.TOP_CENTER: x = containerW / 2; y = marginY; break;
    case PositionAnchor.TOP_RIGHT: x = containerW - marginX; y = marginY; break;
    case PositionAnchor.CENTER_LEFT: x = marginX; y = containerH / 2; break;
    case PositionAnchor.CENTER: x = containerW / 2; y = containerH / 2; break;
    case PositionAnchor.CENTER_RIGHT: x = containerW - marginX; y = containerH / 2; break;
    case PositionAnchor.BOTTOM_LEFT: x = marginX; y = containerH - marginY; break;
    case PositionAnchor.BOTTOM_CENTER: x = containerW / 2; y = containerH - marginY; break;
    case PositionAnchor.BOTTOM_RIGHT: x = containerW - marginX; y = containerH - marginY; break;
    default: x = containerW / 2; y = containerH / 2;
  }

  if (settings.anchor.includes('LEFT')) x += contentW / 2;
  if (settings.anchor.includes('RIGHT')) x -= contentW / 2;
  if (settings.anchor.includes('TOP')) y += contentH / 2;
  if (settings.anchor.includes('BOTTOM')) y -= contentH / 2;

  return { x: x + settings.offsetX, y: y + settings.offsetY };
};

const drawTiled = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  settings: WatermarkLayer,
  drawCallback: (x: number, y: number) => void
) => {
  const gapX = settings.tileGapX;
  const gapY = settings.tileGapY;
  
  for (let x = -width; x < width * 2; x += gapX) {
    for (let y = -height; y < height * 2; y += gapY) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((settings.rotate * Math.PI) / 180);
      drawCallback(0, 0);
      ctx.restore();
    }
  }
};

// --- Export Utilities ---

export const exportImage = async (
  sourceUrl: string,
  layers: WatermarkLayer[],
  imageMap: Record<string, HTMLImageElement>
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject('Could not get canvas context');

      ctx.drawImage(img, 0, 0);
      drawComposite(ctx, canvas.width, canvas.height, layers, imageMap);

      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.onerror = reject;
    img.src = sourceUrl;
  });
};

export const exportVideo = async (
  sourceUrl: string,
  layers: WatermarkLayer[],
  imageMap: Record<string, HTMLImageElement>,
  onProgress: (progress: number) => void
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.src = sourceUrl;
    video.muted = true;

    video.onloadedmetadata = () => {
      const width = video.videoWidth;
      const height = video.videoHeight;
      const duration = video.duration;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject('No canvas context');
        return;
      }

      // Capture stream logic
      const canvasStream = canvas.captureStream(30);
      let finalStream = canvasStream;
      
      if ((video as any).captureStream) {
         const videoStream = (video as any).captureStream() as MediaStream;
         const audioTracks = videoStream.getAudioTracks();
         if (audioTracks.length > 0) finalStream.addTrack(audioTracks[0]);
      } else if ((video as any).mozCaptureStream) {
         const videoStream = (video as any).mozCaptureStream() as MediaStream;
         const audioTracks = videoStream.getAudioTracks();
         if (audioTracks.length > 0) finalStream.addTrack(audioTracks[0]);
      }

      const mediaRecorder = new MediaRecorder(finalStream, {
        mimeType: 'video/webm;codecs=vp9'
      });
      
      const chunks: BlobPart[] = [];
      
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        video.remove();
        canvas.remove();
        resolve(url);
      };

      mediaRecorder.start();
      video.play().catch(e => reject(e));

      const renderFrame = () => {
        if (video.paused || video.ended) {
          if (video.ended) mediaRecorder.stop();
          return;
        }

        ctx.drawImage(video, 0, 0, width, height);
        drawComposite(ctx, width, height, layers, imageMap);

        onProgress((video.currentTime / duration) * 100);
        requestAnimationFrame(renderFrame);
      };

      renderFrame();
    };

    video.onerror = (e) => reject(e);
  });
};