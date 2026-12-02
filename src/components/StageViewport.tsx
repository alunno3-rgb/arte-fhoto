import React, { useEffect, useRef, useState } from 'react';
import { Move, Sun, Image as ImageIcon, Upload } from 'lucide-react';
import {
  ColorSettings,
  FunctionalZone,
  LightingSettings,
  LightSource,
  PerspectiveSettings,
  PlacedElement,
  RenderMode,
  ZoneBounds,
} from '../types/studio';
import {
  buildImageFilterCss,
  getClipPathForZone,
  getLightGeometry,
  kelvinToCssRgba,
  kelvinToRgb,
} from '../utils/colorAndLight';
import { DecorativeElementSvg } from './DecorativeElementSvg';
import { ELEMENT_CATALOG } from '../data/studioCatalog';

interface StageViewportProps {
  imageUrl: string;
  roomName: string;
  lighting: LightingSettings;
  color: ColorSettings;
  renderMode: RenderMode;
  lightSources: LightSource[];
  perspective: PerspectiveSettings;
  functionalZones: FunctionalZone[];
  elements: PlacedElement[];
  selectedElementId: string | null;
  selectedLightId: string | null;
  showLightHandles: boolean;
  editingFocalZone: boolean;
  compareMode: boolean;
  elementsLayerRef: React.RefObject<HTMLDivElement | null>;
  onSelectElement: (id: string | null) => void;
  onSelectLight: (id: string | null) => void;
  onUpdateElement: (id: string, patch: Partial<PlacedElement>) => void;
  onUpdateLightSource: (id: string, patch: Partial<LightSource>) => void;
  onUpdatePerspective: (patch: Partial<PerspectiveSettings>) => void;
  onUpdateFocalZone: (bounds: ZoneBounds) => void;
  onDropImageFile: (file: File) => void;
}

type DragTarget =
  | { type: 'element'; id: string; startX: number; startY: number; origX: number; origY: number }
  | { type: 'scale-element'; id: string; startY: number; origScale: number }
  | { type: 'light'; id: string }
  | { type: 'light-aim'; id: string; originX: number; originY: number }
  | { type: 'vp1' }
  | { type: 'vp2' }
  | { type: 'split' }
  | { type: 'zone-tl' }
  | { type: 'zone-br' };

export const StageViewport: React.FC<StageViewportProps> = ({
  imageUrl,
  roomName,
  lighting,
  color,
  renderMode,
  lightSources,
  perspective,
  functionalZones,
  elements,
  selectedElementId,
  selectedLightId,
  showLightHandles,
  editingFocalZone,
  compareMode,
  elementsLayerRef,
  onSelectElement,
  onSelectLight,
  onUpdateElement,
  onUpdateLightSource,
  onUpdatePerspective,
  onUpdateFocalZone,
  onDropImageFile,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [dragTarget, setDragTarget] = useState<DragTarget | null>(null);
  const [splitPercent, setSplitPercent] = useState<number>(50);
  const [imageError, setImageError] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  useEffect(() => {
    setImageError(false);
  }, [imageUrl]);

  useEffect(() => {
    if (!dragTarget) return;

    const handlePointerMove = (e: PointerEvent) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const pctX = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const pctY = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));

      if (dragTarget.type === 'element') {
        const dx = ((e.clientX - dragTarget.startX) / rect.width) * 100;
        const dy = ((e.clientY - dragTarget.startY) / rect.height) * 100;
        onUpdateElement(dragTarget.id, {
          x: Math.max(4, Math.min(96, dragTarget.origX + dx)),
          y: Math.max(4, Math.min(96, dragTarget.origY + dy)),
        });
      } else if (dragTarget.type === 'scale-element') {
        const dy = (e.clientY - dragTarget.startY) / 140;
        onUpdateElement(dragTarget.id, {
          scale: Math.max(0.3, Math.min(2.4, Number((dragTarget.origScale + dy).toFixed(2)))),
        });
      } else if (dragTarget.type === 'light') {
        onUpdateLightSource(dragTarget.id, {
          x: Math.round(pctX * 10) / 10,
          y: Math.round(pctY * 10) / 10,
        });
      } else if (dragTarget.type === 'light-aim') {
        const dx = pctX - dragTarget.originX;
        const dy = (pctY - dragTarget.originY) * 0.5625; // normalize aspect 16:9
        let deg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
        if (deg < 0) deg += 360;
        onUpdateLightSource(dragTarget.id, { angle: deg });
      } else if (dragTarget.type === 'vp1') {
        onUpdatePerspective({
          vpX: Math.round(pctX * 10) / 10,
          vpY: Math.round(pctY * 10) / 10,
          horizonY: Math.round(pctY * 10) / 10,
        });
      } else if (dragTarget.type === 'vp2') {
        onUpdatePerspective({
          vp2X: Math.round(pctX * 10) / 10,
        });
      } else if (dragTarget.type === 'split') {
        setSplitPercent(Math.max(5, Math.min(95, pctX)));
      } else if (dragTarget.type === 'zone-tl') {
        onUpdateFocalZone({
          ...color.zoneBounds,
          left: Math.min(color.zoneBounds.right - 10, Math.round(pctX)),
          top: Math.min(color.zoneBounds.bottom - 10, Math.round(pctY)),
        });
      } else if (dragTarget.type === 'zone-br') {
        onUpdateFocalZone({
          ...color.zoneBounds,
          right: Math.max(color.zoneBounds.left + 10, Math.round(pctX)),
          bottom: Math.max(color.zoneBounds.top + 10, Math.round(pctY)),
        });
      }
    };

    const handlePointerUp = () => {
      setDragTarget(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [
    dragTarget,
    color.zoneBounds,
    onUpdateElement,
    onUpdateLightSource,
    onUpdatePerspective,
    onUpdateFocalZone,
  ]);

  const filterCss = buildImageFilterCss(lighting, color, renderMode);
  const clipPath = getClipPathForZone(color.targetZone, color.zoneBounds);
  const kelvinOffset = Math.abs(lighting.kelvin - 4200) / 2300;
  const kelvinAlpha = Math.min(0.38, kelvinOffset * 0.34);

  return (
    <div
      ref={stageRef}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) {
          onSelectElement(null);
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!isDragOver) setIsDragOver(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setIsDragOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
          onDropImageFile(file);
        }
      }}
      className="relative w-full aspect-video bg-[#16181A] rounded-xl overflow-hidden border border-[#2A2D32] select-none shadow-sm"
    >
      {/* Hidden SVG artistic filters */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="filter-acquerello">
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.1" result="soft" />
            <feColorMatrix
              in="soft"
              type="matrix"
              values="1.08 0 0 0 0.02  0 1.06 0 0 0.02  0 0 1.02 0 0.01  0 0 0 1 0"
              result="warm"
            />
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise" />
            <feDisplacementMap in="warm" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="filter-schizzo">
            <feConvolveMatrix
              order="3"
              kernelMatrix="-1 -1 -1 -1 9 -1 -1 -1 -1"
              preserveAlpha="true"
              result="sharpened"
            />
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="2" result="grain" />
            <feBlend in="sharpened" in2="grain" mode="multiply" />
          </filter>
          <filter id="filter-materica">
            <feTurbulence type="fractalNoise" baseFrequency="0.16" numOctaves="4" result="plaster" />
            <feDiffuseLighting in="plaster" lightingColor="#FFFFFF" surfaceScale="1.2" result="lit">
              <feDistantLight azimuth="45" elevation="60" />
            </feDiffuseLighting>
            <feBlend in="SourceGraphic" in2="lit" mode="soft-light" />
          </filter>
        </defs>
      </svg>

      {/* Layer 1: Base room photograph with brightness, contrast, saturation & artistic filter */}
      {!imageError ? (
        <img
          src={imageUrl}
          alt={`Ambiente ${roomName}`}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-[filter] duration-150"
          style={{ filter: filterCss }}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#23262B] to-[#141518] text-[#A1A5AE] gap-2">
          <ImageIcon className="w-8 h-8 opacity-60" />
          <span className="text-sm font-medium">{roomName}</span>
        </div>
      )}

      {/* Artistic paper grain overlay for non-photographic modes */}
      {renderMode !== 'fotografica' && (
        <div
          className="absolute inset-0 pointer-events-none opacity-25 mix-blend-multiply"
          style={{
            backgroundImage:
              renderMode === 'schizzo'
                ? 'repeating-linear-gradient(135deg, rgba(20,21,24,0.06) 0px, rgba(20,21,24,0.06) 1px, transparent 1px, transparent 5px)'
                : 'radial-gradient(rgba(30,28,24,0.08) 1px, transparent 0)',
            backgroundSize: renderMode === 'schizzo' ? 'auto' : '12px 12px',
          }}
        />
      )}

      {/* Layer 2: Color & Wall Tint Overlay */}
      {color.wallOpacity > 0 && (
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-150"
          style={{
            backgroundColor: color.wallColor,
            opacity: color.wallOpacity / 100,
            mixBlendMode: color.blendMode,
            clipPath,
          }}
        />
      )}

      {/* Layer 3: Shadow & Ambient Fill */}
      {color.shadowOpacity > 0 && (
        <div
          className="absolute inset-0 pointer-events-none mix-blend-multiply"
          style={{
            backgroundColor: color.shadowTint,
            opacity: color.shadowOpacity / 100,
          }}
        />
      )}

      {lighting.ambientFill > 0 && (
        <div
          className="absolute inset-0 pointer-events-none mix-blend-screen"
          style={{
            backgroundColor: '#FFFFFF',
            opacity: (lighting.ambientFill / 100) * 0.28,
          }}
        />
      )}

      {/* Layer 4: Global Kelvin Color Temperature Atmosphere */}
      {kelvinAlpha > 0.01 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: kelvinToCssRgba(lighting.kelvin, 1),
            opacity: kelvinAlpha,
            mixBlendMode: lighting.kelvin < 4200 ? 'soft-light' : 'color',
          }}
        />
      )}

      {/* Layer 5: Multi-Point & Directional Light Sources */}
      {lightSources.map((ls) => {
        if (!ls.enabled || ls.intensity <= 0) return null;
        const geom = getLightGeometry(ls);
        const { r, g, b } = kelvinToRgb(ls.kelvin);
        const alpha = Math.min(0.85, (ls.intensity / 100) * 0.68);
        const widthPct = ls.radius * 2 * 0.72;

        return (
          <div
            key={ls.id}
            className="absolute pointer-events-none mix-blend-screen"
            style={{
              left: `${geom.centerX}%`,
              top: `${geom.centerY}%`,
              width: `${widthPct}%`,
              aspectRatio: '1 / 1',
              transform: `translate(-50%, -50%) rotate(${geom.rotDeg}deg) scale(${geom.scaleX}, ${geom.scaleY})`,
              background: `radial-gradient(circle, rgba(${r},${g},${b},${Math.min(
                0.78,
                alpha * 0.85
              )}) 0%, rgba(${r},${g},${b},${alpha * 0.36}) 46%, rgba(${r},${g},${b},0) 74%)`,
            }}
          />
        );
      })}

      {/* Layer 6: Chiaroscuro / Vignette */}
      {lighting.vignette > 0 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 42%, rgba(10,12,16,${
              (lighting.vignette / 100) * 0.78
            }) 100%)`,
          }}
        />
      )}

      {/* Layer 7: Placed Decorative & Functional Elements */}
      <div
        ref={elementsLayerRef}
        className="absolute inset-0"
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) {
            onSelectElement(null);
          }
        }}
      >
        {elements.map((el) => {
          const def = ELEMENT_CATALOG.find((item) => item.id === el.catalogId);
          const aspect = el.customAspectRatio ?? (def ? def.aspectRatio : 1);
          const baseWidthPct = (el.customImageUrl ? 22 : 16) * el.scale;
          const isSelected = el.id === selectedElementId;
          const shadowBlur = (el.shadow / 100) * 26;
          const shadowAlpha = (el.shadow / 100) * 0.48;

          return (
            <div
              key={el.id}
              data-element-id={el.id}
              onPointerDown={(e) => {
                e.stopPropagation();
                onSelectElement(el.id);
                setDragTarget({
                  type: 'element',
                  id: el.id,
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: el.x,
                  origY: el.y,
                });
              }}
              className={`absolute cursor-move transition-shadow ${
                isSelected ? 'ring-1 ring-[#1E40AF] ring-offset-2 ring-offset-transparent' : ''
              }`}
              style={{
                left: `${el.x}%`,
                top: `${el.y}%`,
                width: `${baseWidthPct}%`,
                aspectRatio: `${aspect}`,
                opacity: el.opacity / 100,
                mixBlendMode: el.customImageUrl ? (el.imageBlendMode ?? 'normal') : undefined,
                transform: `translate(-50%, -50%) perspective(1200px) rotateX(${el.rotateX}deg) rotateY(${el.rotateY}deg) rotate(${el.rotation}deg)`,
                filter:
                  el.shadow > 0
                    ? `drop-shadow(5px 10px ${shadowBlur}px rgba(10,12,16,${shadowAlpha}))`
                    : undefined,
              }}
            >
              {el.customImageUrl ? (
                <img
                  src={el.customImageUrl}
                  alt={el.name}
                  draggable={false}
                  className="w-full h-full object-contain pointer-events-none"
                />
              ) : (
                <DecorativeElementSvg
                  catalogId={el.catalogId}
                  color={el.color}
                  secondaryColor={el.secondaryColor}
                  lightOn={el.lightOn}
                />
              )}

              {isSelected && (
                <>
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-[#141518]/90 text-white text-[11px] font-medium rounded whitespace-nowrap pointer-events-none">
                    {el.name}
                  </div>
                  <button
                    type="button"
                    aria-label="Ridimensiona elemento"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setDragTarget({
                        type: 'scale-element',
                        id: el.id,
                        startY: e.clientY,
                        origScale: el.scale,
                      });
                    }}
                    className="absolute -bottom-2 -right-2 w-4 h-4 bg-[#1E40AF] border-2 border-white rounded-full cursor-nwse-resize shadow"
                  />
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Layer 8: Architectural Perspective Grid & Functional Zones */}
      {(perspective.enabled || perspective.showFunctionalZones) && (
        <svg
          viewBox="0 0 1000 562.5"
          className="absolute inset-0 w-full h-full pointer-events-none"
          preserveAspectRatio="none"
        >
          {/* Functional Zones tailored to Room Function */}
          {perspective.showFunctionalZones &&
            functionalZones.map((zone) => {
              const zx = (zone.x / 100) * 1000;
              const zy = (zone.y / 100) * 562.5;
              const zw = (zone.width / 100) * 1000;
              const zh = (zone.height / 100) * 562.5;
              return (
                <g key={zone.id}>
                  <rect
                    x={zx}
                    y={zy}
                    width={zw}
                    height={zh}
                    fill="rgba(30, 64, 175, 0.08)"
                    stroke="rgba(255, 255, 255, 0.72)"
                    strokeWidth="1.2"
                    strokeDasharray="6 4"
                  />
                  <rect
                    x={zx + 8}
                    y={zy + 8}
                    width={Math.min(zw - 16, zone.label.length * 7.2 + 18)}
                    height="22"
                    rx="3"
                    fill="rgba(20, 21, 24, 0.8)"
                  />
                  <text
                    x={zx + 17}
                    y={zy + 23}
                    fill="#F6F5F2"
                    fontSize="11"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontWeight="600"
                  >
                    {zone.label}
                  </text>
                </g>
              );
            })}

          {/* Perspective Lines */}
          {perspective.enabled && (
            <g opacity={perspective.gridOpacity / 100}>
              {/* Horizon line */}
              <line
                x1="0"
                y1={(perspective.horizonY / 100) * 562.5}
                x2="1000"
                y2={(perspective.horizonY / 100) * 562.5}
                stroke="#93C5FD"
                strokeWidth="1.2"
                strokeDasharray="8 5"
              />

              {perspective.mode === 'one-point' && (
                <>
                  {Array.from({ length: 16 }).map((_, i) => {
                    const angle = (i / 16) * Math.PI * 2;
                    const vx = (perspective.vpX / 100) * 1000;
                    const vy = (perspective.vpY / 100) * 562.5;
                    return (
                      <line
                        key={i}
                        x1={vx}
                        y1={vy}
                        x2={vx + Math.cos(angle) * 1400}
                        y2={vy + Math.sin(angle) * 1400}
                        stroke="#FFFFFF"
                        strokeWidth="1"
                      />
                    );
                  })}
                  {/* Depth rectangles */}
                  {[0.25, 0.5, 0.75].map((ratio) => {
                    const vx = (perspective.vpX / 100) * 1000;
                    const vy = (perspective.vpY / 100) * 562.5;
                    return (
                      <rect
                        key={ratio}
                        x={vx * (1 - ratio)}
                        y={vy * (1 - ratio)}
                        width={1000 * ratio}
                        height={562.5 * ratio}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity="0.45"
                        strokeWidth="0.9"
                      />
                    );
                  })}
                </>
              )}

              {perspective.mode === 'two-point' && (
                <>
                  {Array.from({ length: 11 }).map((_, i) => {
                    const yTarget = (i / 10) * 562.5;
                    return (
                      <g key={i}>
                        <line
                          x1={(perspective.vpX / 100) * 1000}
                          y1={(perspective.horizonY / 100) * 562.5}
                          x2="1000"
                          y2={yTarget}
                          stroke="#FFFFFF"
                          strokeWidth="0.9"
                        />
                        <line
                          x1={(perspective.vp2X / 100) * 1000}
                          y1={(perspective.horizonY / 100) * 562.5}
                          x2="0"
                          y2={yTarget}
                          stroke="#93C5FD"
                          strokeWidth="0.9"
                        />
                      </g>
                    );
                  })}
                  {[0.2, 0.35, 0.5, 0.65, 0.8].map((xRatio) => (
                    <line
                      key={xRatio}
                      x1={xRatio * 1000}
                      y1="0"
                      x2={xRatio * 1000}
                      y2="562.5"
                      stroke="#FFFFFF"
                      strokeOpacity="0.35"
                      strokeWidth="0.8"
                    />
                  ))}
                </>
              )}

              {perspective.mode === 'golden' && (
                <>
                  {[38.2, 61.8].map((pct) => (
                    <g key={pct}>
                      <line
                        x1={(pct / 100) * 1000}
                        y1="0"
                        x2={(pct / 100) * 1000}
                        y2="562.5"
                        stroke="#FDE68A"
                        strokeWidth="1.2"
                      />
                      <line
                        x1="0"
                        y1={(pct / 100) * 562.5}
                        x2="1000"
                        y2={(pct / 100) * 562.5}
                        stroke="#FDE68A"
                        strokeWidth="1.2"
                      />
                    </g>
                  ))}
                  <line x1="0" y1="0" x2="1000" y2="562.5" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
                  <line x1="1000" y1="0" x2="0" y2="562.5" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
                </>
              )}
            </g>
          )}
        </svg>
      )}

      {/* Draggable Vanishing Point Handles when Perspective Grid is active */}
      {perspective.enabled && (perspective.mode === 'one-point' || perspective.mode === 'two-point') && (
        <>
          <button
            type="button"
            title="Trascina Punto di Fuga 1"
            onPointerDown={(e) => {
              e.stopPropagation();
              setDragTarget({ type: 'vp1' });
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#1E40AF] text-white border-2 border-white shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing z-20"
            style={{ left: `${perspective.vpX}%`, top: `${perspective.vpY}%` }}
          >
            <Move className="w-3 h-3" />
          </button>

          {perspective.mode === 'two-point' && (
            <button
              type="button"
              title="Trascina Punto di Fuga 2"
              onPointerDown={(e) => {
                e.stopPropagation();
                setDragTarget({ type: 'vp2' });
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#0F766E] text-white border-2 border-white shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing z-20"
              style={{ left: `${perspective.vp2X}%`, top: `${perspective.horizonY}%` }}
            >
              <Move className="w-3 h-3" />
            </button>
          )}
        </>
      )}

      {/* Draggable Light Source Handles & Directional Aim Indicators */}
      {showLightHandles &&
        lightSources.map((ls) => {
          const isSelected = ls.id === selectedLightId;
          const type = ls.type ?? 'diffusa';
          const angleDeg = ls.angle ?? 90;
          const rad = (angleDeg * Math.PI) / 180;
          const aimX = ls.x + Math.cos(rad) * 8;
          const aimY = ls.y + Math.sin(rad) * 8 * 1.77;

          return (
            <React.Fragment key={ls.id}>
              {isSelected && type !== 'diffusa' && ls.enabled && (
                <>
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none z-15"
                  >
                    <line
                      x1={ls.x}
                      y1={ls.y}
                      x2={aimX}
                      y2={aimY}
                      stroke="#FDE68A"
                      strokeWidth="0.35"
                      strokeDasharray="1 0.8"
                    />
                  </svg>
                  <button
                    type="button"
                    title="Trascina per orientare il fascio luminoso"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setDragTarget({
                        type: 'light-aim',
                        id: ls.id,
                        originX: ls.x,
                        originY: ls.y,
                      });
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#FEF3C7] border-2 border-[#B45309] shadow cursor-crosshair z-25"
                    style={{ left: `${aimX}%`, top: `${aimY}%` }}
                  />
                </>
              )}

              <button
                type="button"
                title={`Trascina punto luce: ${ls.label}`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onSelectLight(ls.id);
                  setDragTarget({ type: 'light', id: ls.id });
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-2 shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing z-20 transition-transform ${
                  ls.enabled
                    ? isSelected
                      ? 'bg-[#D97706] border-white text-white scale-115 ring-2 ring-[#FDE68A]'
                      : 'bg-[#F59E0B] border-white text-white'
                    : 'bg-[#374151] border-white/70 text-white/70'
                }`}
                style={{ left: `${ls.x}%`, top: `${ls.y}%` }}
              >
                <Sun className="w-3.5 h-3.5" />
                <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-[#141518]/85 text-white text-[10px] font-mono tabular-nums rounded whitespace-nowrap pointer-events-none">
                  {ls.label.split(' ')[0]} · {ls.enabled ? `${ls.intensity}%` : 'Off'}
                </span>
              </button>
            </React.Fragment>
          );
        })}

      {/* Interactive Focal Wall Frame Editor */}
      {editingFocalZone && color.targetZone === 'focal-wall' && (
        <div
          className="absolute border-2 border-dashed border-white bg-[#1E40AF]/10 pointer-events-none z-25"
          style={{
            left: `${color.zoneBounds.left}%`,
            top: `${color.zoneBounds.top}%`,
            width: `${color.zoneBounds.right - color.zoneBounds.left}%`,
            height: `${color.zoneBounds.bottom - color.zoneBounds.top}%`,
          }}
        >
          <span className="absolute top-2 left-2 px-2 py-0.5 bg-[#141518]/85 text-white text-[11px] font-medium rounded">
            Parete Focale
          </span>
          <button
            type="button"
            title="Sposta angolo superiore sinistro"
            onPointerDown={(e) => {
              e.stopPropagation();
              setDragTarget({ type: 'zone-tl' });
            }}
            className="pointer-events-auto absolute -top-2.5 -left-2.5 w-5 h-5 rounded-full bg-[#1E40AF] border-2 border-white shadow cursor-nwse-resize"
          />
          <button
            type="button"
            title="Sposta angolo inferiore destro"
            onPointerDown={(e) => {
              e.stopPropagation();
              setDragTarget({ type: 'zone-br' });
            }}
            className="pointer-events-auto absolute -bottom-2.5 -right-2.5 w-5 h-5 rounded-full bg-[#1E40AF] border-2 border-white shadow cursor-nwse-resize"
          />
        </div>
      )}

      {/* Drag & Drop Image Overlay */}
      {isDragOver && (
        <div className="absolute inset-0 z-40 bg-[#141518]/75 border-2 border-dashed border-[#93C5FD] flex flex-col items-center justify-center gap-2 text-white pointer-events-none">
          <Upload className="w-8 h-8 text-[#93C5FD]" />
          <div className="text-sm font-semibold">
            Rilascia qui la tua immagine per modificarla nell’atelier
          </div>
        </div>
      )}

      {/* Layer 9: Prima / Dopo Split Comparison Curtain */}
      {compareMode && !imageError && (
        <div className="absolute inset-0 z-30 pointer-events-none">
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
          >
            <img
              src={imageUrl}
              alt="Base originale"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#141518]/80 text-white text-xs font-medium rounded">
              Originale
            </span>
          </div>

          <span className="absolute top-3 right-3 px-2.5 py-1 bg-[#1E40AF]/90 text-white text-xs font-medium rounded">
            Progetto Attuale
          </span>

          {/* Vertical Divider Line + Handle */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white shadow pointer-events-auto cursor-ew-resize"
            style={{ left: `${splitPercent}%` }}
            onPointerDown={(e) => {
              e.stopPropagation();
              setDragTarget({ type: 'split' });
            }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white text-[#141518] shadow-md flex items-center justify-center text-xs font-bold">
              ↔
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
