import {
  ColorSettings,
  LightingSettings,
  LightSource,
  PerspectiveSettings,
  PlacedElement,
  RenderMode,
} from '../types/studio';

/**
 * Converts a color temperature in Kelvin (2000K - 7000K) to RGB values
 * using Tanner Helland's blackbody approximation.
 */
export function kelvinToRgb(kelvin: number): { r: number; g: number; b: number } {
  const temp = Math.max(1800, Math.min(8000, kelvin)) / 100;
  let r: number;
  let g: number;
  let b: number;

  if (temp <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(temp) - 161.1195681661;
    b = temp <= 19 ? 0 : 138.5177312231 * Math.log(temp - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(temp - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(temp - 60, -0.0755148492);
    b = 255;
  }

  return {
    r: Math.round(Math.max(0, Math.min(255, r))),
    g: Math.round(Math.max(0, Math.min(255, g))),
    b: Math.round(Math.max(0, Math.min(255, b))),
  };
}

export function kelvinToCssRgba(kelvin: number, alpha: number): string {
  const { r, g, b } = kelvinToRgb(kelvin);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getKelvinLabel(kelvin: number): string {
  if (kelvin <= 2700) return 'Calda Intima';
  if (kelvin <= 3400) return 'Calda Abitativa';
  if (kelvin <= 4300) return 'Neutra Naturale';
  if (kelvin <= 5400) return 'Diurna Chiara';
  return 'Fredda Zenitale';
}

export function getLightGeometry(ls: LightSource) {
  const type = ls.type ?? 'diffusa';
  const angleDeg = ls.angle ?? 90;
  const spread = ls.spread ?? 60;
  const rad = (angleDeg * Math.PI) / 180;

  let centerX = ls.x;
  let centerY = ls.y;
  let scaleX = 1;
  let scaleY = 1;
  let rotDeg = 0;

  if (type === 'faretto') {
    const offset = ls.radius * 0.44;
    centerX = ls.x + Math.cos(rad) * offset;
    centerY = ls.y + Math.sin(rad) * offset * 1.45;
    scaleX = 1.35;
    scaleY = Math.max(0.36, (spread / 100) * 0.85);
    rotDeg = angleDeg;
  } else if (type === 'finestra') {
    const offset = ls.radius * 0.34;
    centerX = ls.x + Math.cos(rad) * offset;
    centerY = ls.y + Math.sin(rad) * offset * 1.3;
    scaleX = 1.55;
    scaleY = Math.max(0.55, (spread / 100) * 1.05);
    rotDeg = angleDeg;
  } else if (type === 'lineare') {
    scaleX = 1.9;
    scaleY = Math.max(0.28, (spread / 100) * 0.55);
    rotDeg = angleDeg - 90;
  }

  return { type, angleDeg, spread, centerX, centerY, scaleX, scaleY, rotDeg };
}

export function buildImageFilterCss(
  lighting: LightingSettings,
  color: ColorSettings,
  renderMode: RenderMode
): string {
  const b = lighting.brightness / 100;
  const c = lighting.contrast / 100;
  const s = color.saturation / 100;

  if (renderMode === 'acquerello') {
    return `brightness(${(b * 1.06).toFixed(2)}) contrast(${(c * 0.94).toFixed(2)}) saturate(${(s * 1.18).toFixed(2)}) url(#filter-acquerello)`;
  }
  if (renderMode === 'schizzo') {
    return `brightness(${(b * 1.08).toFixed(2)}) contrast(${(c * 1.26).toFixed(2)}) grayscale(0.88) sepia(0.14) url(#filter-schizzo)`;
  }
  if (renderMode === 'materica') {
    return `brightness(${(b * 0.98).toFixed(2)}) contrast(${(c * 1.14).toFixed(2)}) saturate(${(s * 0.85).toFixed(2)}) url(#filter-materica)`;
  }

  return `brightness(${b.toFixed(2)}) contrast(${c.toFixed(2)}) saturate(${s.toFixed(2)})`;
}

export function getClipPathForZone(
  targetZone: ColorSettings['targetZone'],
  bounds: ColorSettings['zoneBounds']
): string | undefined {
  if (targetZone === 'full') return undefined;
  if (targetZone === 'focal-wall') {
    return `inset(${bounds.top}% ${100 - bounds.right}% ${100 - bounds.bottom}% ${bounds.left}% round 2px)`;
  }
  if (targetZone === 'lower-band') {
    return `inset(52% 0% 0% 0%)`;
  }
  if (targetZone === 'upper-band') {
    return `inset(0% 0% 48% 0%)`;
  }
  return undefined;
}

/**
 * Renders the complete composition (base photo + filters + color zone + lighting +
 * perspective grid + decorative SVG elements) to a 1920x1080 PNG file download.
 */
export async function exportCompositionToPng(params: {
  imageUrl: string;
  roomName: string;
  styleName: string;
  lighting: LightingSettings;
  color: ColorSettings;
  renderMode: RenderMode;
  lightSources: LightSource[];
  perspective: PerspectiveSettings;
  elements: PlacedElement[];
  elementContainerEl: HTMLElement | null;
}): Promise<void> {
  const {
    imageUrl,
    roomName,
    styleName,
    lighting,
    color,
    renderMode,
    lightSources,
    perspective,
    elements,
    elementContainerEl,
  } = params;

  const width = 1920;
  const height = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Impossibile caricare immagine base'));
    img.src = imageUrl;
  });

  // Cover-fit calculation
  const imgRatio = img.width / img.height;
  const canvasRatio = width / height;
  let drawW = width;
  let drawH = height;
  let offsetX = 0;
  let offsetY = 0;

  if (imgRatio > canvasRatio) {
    drawW = height * imgRatio;
    offsetX = (width - drawW) / 2;
  } else {
    drawH = width / imgRatio;
    offsetY = (height - drawH) / 2;
  }

  // 1. Base photo with CSS filter equivalents
  ctx.save();
  const b = lighting.brightness / 100;
  const c = lighting.contrast / 100;
  const s = color.saturation / 100;
  if (renderMode === 'schizzo') {
    ctx.filter = `brightness(${(b * 1.08).toFixed(2)}) contrast(${(c * 1.25).toFixed(2)}) grayscale(0.88) sepia(0.14)`;
  } else if (renderMode === 'acquerello') {
    ctx.filter = `brightness(${(b * 1.05).toFixed(2)}) contrast(${(c * 0.94).toFixed(2)}) saturate(${(s * 1.18).toFixed(2)}) blur(0.6px)`;
  } else if (renderMode === 'materica') {
    ctx.filter = `brightness(${(b * 0.98).toFixed(2)}) contrast(${(c * 1.14).toFixed(2)}) saturate(${(s * 0.85).toFixed(2)})`;
  } else {
    ctx.filter = `brightness(${b.toFixed(2)}) contrast(${c.toFixed(2)}) saturate(${s.toFixed(2)})`;
  }
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();

  // 2. Color tint zone
  if (color.wallOpacity > 0) {
    ctx.save();
    if (color.targetZone === 'focal-wall') {
      const { left, right, top, bottom } = color.zoneBounds;
      ctx.beginPath();
      ctx.rect(
        (left / 100) * width,
        (top / 100) * height,
        ((right - left) / 100) * width,
        ((bottom - top) / 100) * height
      );
      ctx.clip();
    } else if (color.targetZone === 'lower-band') {
      ctx.beginPath();
      ctx.rect(0, height * 0.52, width, height * 0.48);
      ctx.clip();
    } else if (color.targetZone === 'upper-band') {
      ctx.beginPath();
      ctx.rect(0, 0, width, height * 0.52);
      ctx.clip();
    }

    const blendMap: Record<ColorSettings['blendMode'], GlobalCompositeOperation> = {
      multiply: 'multiply',
      'soft-light': 'soft-light',
      color: 'color',
      overlay: 'overlay',
    };
    ctx.globalCompositeOperation = blendMap[color.blendMode];
    ctx.globalAlpha = color.wallOpacity / 100;
    ctx.fillStyle = color.wallColor;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 3. Shadow tint & ambient fill
  if (color.shadowOpacity > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = color.shadowOpacity / 100;
    ctx.fillStyle = color.shadowTint;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 4. Kelvin atmospheric color temperature
  const kelvinOffset = Math.abs(lighting.kelvin - 4200) / 2300;
  if (kelvinOffset > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = lighting.kelvin < 4200 ? 'soft-light' : 'color';
    ctx.globalAlpha = Math.min(0.42, kelvinOffset * 0.36);
    ctx.fillStyle = kelvinToCssRgba(lighting.kelvin, 1);
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 5. Directional & multi-point light sources
  for (const ls of lightSources) {
    if (!ls.enabled || ls.intensity <= 0) continue;
    const geom = getLightGeometry(ls);
    const { r, g, b: bl } = kelvinToRgb(ls.kelvin);
    const alpha = Math.min(0.85, (ls.intensity / 100) * 0.68);
    const rad = (ls.radius / 100) * width * 0.65;

    // Pass A: Soft luminance lift (overlay) to brighten dark areas naturally
    ctx.save();
    ctx.translate((geom.centerX / 100) * width, (geom.centerY / 100) * height);
    ctx.rotate((geom.rotDeg * Math.PI) / 180);
    ctx.scale(geom.scaleX, geom.scaleY);
    const liftGrad = ctx.createRadialGradient(0, 0, rad * 0.04, 0, 0, rad);
    liftGrad.addColorStop(0, `rgba(${r}, ${g}, ${bl}, ${Math.min(0.65, alpha * 0.72)})`);
    liftGrad.addColorStop(0.5, `rgba(${r}, ${g}, ${bl}, ${alpha * 0.28})`);
    liftGrad.addColorStop(1, `rgba(${r}, ${g}, ${bl}, 0)`);
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = liftGrad;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 6. Vignette
  if (lighting.vignette > 0) {
    ctx.save();
    const vGrad = ctx.createRadialGradient(
      width / 2,
      height / 2,
      width * 0.25,
      width / 2,
      height / 2,
      width * 0.72
    );
    vGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vGrad.addColorStop(1, `rgba(10,12,15,${(lighting.vignette / 100) * 0.78})`);
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 7. Placed decorative elements (custom uploaded images & SVG vectors)
  if (elementContainerEl && elements.length > 0) {
    for (const el of elements) {
      if (el.customImageUrl) {
        try {
          const elImg = new Image();
          elImg.crossOrigin = 'anonymous';
          await new Promise<void>((res, rej) => {
            elImg.onload = () => res();
            elImg.onerror = () => rej();
            elImg.src = el.customImageUrl!;
          });

          const cx = (el.x / 100) * width;
          const cy = (el.y / 100) * height;
          const basePx = width * 0.22 * el.scale;
          const aspect = elImg.width / Math.max(1, elImg.height);
          const w = basePx;
          const h = basePx / aspect;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate((el.rotation * Math.PI) / 180);
          const scaleX = Math.max(0.25, Math.cos((el.rotateY * Math.PI) / 180));
          const scaleY = Math.max(0.25, Math.cos((el.rotateX * Math.PI) / 180));
          ctx.scale(scaleX, scaleY);
          ctx.globalAlpha = el.opacity / 100;
          if (el.imageBlendMode === 'multiply') {
            ctx.globalCompositeOperation = 'multiply';
          } else if (el.imageBlendMode === 'screen') {
            ctx.globalCompositeOperation = 'screen';
          }
          if (el.shadow > 0) {
            ctx.shadowColor = `rgba(10, 12, 16, ${(el.shadow / 100) * 0.45})`;
            ctx.shadowBlur = (el.shadow / 100) * 28;
            ctx.shadowOffsetX = 6;
            ctx.shadowOffsetY = 12;
          }
          ctx.drawImage(elImg, -w / 2, -h / 2, w, h);
          ctx.restore();
        } catch {
          // Skip broken custom image on export
        }
        continue;
      }

      const node = elementContainerEl.querySelector(
        `[data-element-id="${el.id}"] svg`
      ) as SVGSVGElement | null;
      if (!node) continue;

      const serializer = new XMLSerializer();
      const svgStr = serializer.serializeToString(node);
      const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      try {
        const elImg = new Image();
        await new Promise<void>((res, rej) => {
          elImg.onload = () => res();
          elImg.onerror = () => rej();
          elImg.src = url;
        });

        const cx = (el.x / 100) * width;
        const cy = (el.y / 100) * height;
        const basePx = width * 0.16 * el.scale;
        const aspect = elImg.width / Math.max(1, elImg.height);
        const w = basePx;
        const h = basePx / aspect;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((el.rotation * Math.PI) / 180);
        // Approximate 3D perspective foreshortening
        const scaleX = Math.max(0.25, Math.cos((el.rotateY * Math.PI) / 180));
        const scaleY = Math.max(0.25, Math.cos((el.rotateX * Math.PI) / 180));
        ctx.scale(scaleX, scaleY);
        ctx.globalAlpha = el.opacity / 100;
        if (el.shadow > 0) {
          ctx.shadowColor = `rgba(10, 12, 16, ${(el.shadow / 100) * 0.45})`;
          ctx.shadowBlur = (el.shadow / 100) * 28;
          ctx.shadowOffsetX = 6;
          ctx.shadowOffsetY = 12;
        }
        ctx.drawImage(elImg, -w / 2, -h / 2, w, h);
        ctx.restore();
      } finally {
        URL.revokeObjectURL(url);
      }
    }
  }

  // 8. Optional perspective grid overlay on export if enabled
  if (perspective.enabled) {
    ctx.save();
    ctx.strokeStyle = `rgba(255,255,255,${(perspective.gridOpacity / 100) * 0.45})`;
    ctx.lineWidth = 1.25;
    const vx = (perspective.vpX / 100) * width;
    const vy = (perspective.vpY / 100) * height;
    const rays = 16;
    for (let i = 0; i < rays; i++) {
      const angle = (i / rays) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx + Math.cos(angle) * width * 1.4, vy + Math.sin(angle) * width * 1.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 9. Clean architectural title strip at bottom-left corner
  ctx.save();
  ctx.fillStyle = 'rgba(16, 18, 22, 0.72)';
  ctx.fillRect(36, height - 86, 560, 50);
  ctx.fillStyle = '#F6F5F2';
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${roomName}  ·  ${styleName}  ·  ${lighting.kelvin}K  ·  ${color.wallColor.toUpperCase()}`,
    54,
    height - 55
  );
  ctx.restore();

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `atelier-spazio-${roomName.toLowerCase().replace(/\s+/g, '-')}.png`;
  link.href = dataUrl;
  link.click();
}
