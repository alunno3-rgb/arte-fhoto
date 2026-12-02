import React, { useRef, useState } from 'react';
import {
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  Lightbulb,
  RotateCcw,
  Trash2,
  ArrowUp,
} from 'lucide-react';
import {
  ARCHITECTURAL_PALETTE,
  ELEMENT_CATALOG,
  LIGHTING_SCENARIOS,
  MULTI_LIGHT_SCHEMES,
  MultiLightScheme,
} from '../data/studioCatalog';
import {
  ColorBlendMode,
  ColorSettings,
  ColorTargetZone,
  ElementCategory,
  FunctionalZone,
  InspectorTab,
  LightingSettings,
  LightSource,
  LightSourceType,
  PerspectiveMode,
  PerspectiveSettings,
  PlacedElement,
  RenderMode,
} from '../types/studio';
import { getKelvinLabel } from '../utils/colorAndLight';
import { DecorativeElementSvg } from './DecorativeElementSvg';

interface InspectorPanelProps {
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  lighting: LightingSettings;
  onUpdateLighting: (patch: Partial<LightingSettings>) => void;
  lightSources: LightSource[];
  selectedLightId: string | null;
  showLightHandles: boolean;
  onToggleLightHandles: () => void;
  onSelectLight: (id: string | null) => void;
  onUpdateLightSource: (id: string, patch: Partial<LightSource>) => void;
  onAddLightSource: (type?: LightSourceType) => void;
  onDuplicateLightSource: (id: string) => void;
  onRemoveLightSource: (id: string) => void;
  onApplyMultiLightScheme: (scheme: MultiLightScheme) => void;
  color: ColorSettings;
  onUpdateColor: (patch: Partial<ColorSettings>) => void;
  renderMode: RenderMode;
  onChangeRenderMode: (mode: RenderMode) => void;
  perspective: PerspectiveSettings;
  onUpdatePerspective: (patch: Partial<PerspectiveSettings>) => void;
  onResetPerspective: () => void;
  functionalZones: FunctionalZone[];
  architecturalGuidance: string;
  elements: PlacedElement[];
  selectedElementId: string | null;
  editingFocalZone: boolean;
  onToggleEditFocalZone: () => void;
  onAddElement: (catalogId: string) => void;
  onUploadOverlayImage: (file: File) => void;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, patch: Partial<PlacedElement>) => void;
  onBringElementForward: (id: string) => void;
  onDuplicateElement: (id: string) => void;
  onRemoveElement: (id: string) => void;
}

const TABS: { id: InspectorTab; label: string }[] = [
  { id: 'luce', label: 'Luce' },
  { id: 'colore', label: 'Colore' },
  { id: 'elementi', label: 'Elementi' },
  { id: 'prospettiva', label: 'Prospettiva' },
];

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  activeTab,
  onTabChange,
  lighting,
  onUpdateLighting,
  lightSources,
  selectedLightId,
  showLightHandles,
  onToggleLightHandles,
  onSelectLight,
  onUpdateLightSource,
  onAddLightSource,
  onDuplicateLightSource,
  onRemoveLightSource,
  onApplyMultiLightScheme,
  color,
  onUpdateColor,
  renderMode,
  onChangeRenderMode,
  perspective,
  onUpdatePerspective,
  onResetPerspective,
  functionalZones,
  architecturalGuidance,
  elements,
  selectedElementId,
  editingFocalZone,
  onToggleEditFocalZone,
  onAddElement,
  onUploadOverlayImage,
  onSelectElement,
  onUpdateElement,
  onBringElementForward,
  onDuplicateElement,
  onRemoveElement,
}) => {
  const [elementFilter, setElementFilter] = useState<ElementCategory | 'all'>('all');
  const overlayFileRef = useRef<HTMLInputElement | null>(null);

  const selectedElement = elements.find((el) => el.id === selectedElementId) ?? null;

  const filteredCatalog =
    elementFilter === 'all'
      ? ELEMENT_CATALOG
      : ELEMENT_CATALOG.filter((item) => item.category === elementFilter);

  return (
    <aside className="bg-white border border-[#E4E1DA] rounded-xl flex flex-col overflow-hidden">
      {/* Segmented Inspector Tabs */}
      <div className="p-2 border-b border-[#E4E1DA] bg-[#FAF9F6]">
        <div className="grid grid-cols-4 gap-1 p-1 bg-[#EFECE6] rounded-lg">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#141518] shadow-xs'
                    : 'text-[#5C5E66] hover:text-[#141518]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Panel Body */}
      <div className="p-5 space-y-6 overflow-y-auto max-h-[680px]">
        {/* ======================== TAB 1: LUCE ======================== */}
        {activeTab === 'luce' && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[#141518]">Scenari Orari</h3>
                <span className="text-xs font-mono tabular-nums text-[#5C5E66]">
                  {lighting.kelvin}K · {getKelvinLabel(lighting.kelvin)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {LIGHTING_SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() =>
                      onUpdateLighting({
                        kelvin: sc.kelvin,
                        brightness: sc.brightness,
                        contrast: sc.contrast,
                        vignette: sc.vignette,
                      })
                    }
                    className="px-3 py-2 text-left text-xs font-medium border border-[#E4E1DA] rounded-lg hover:border-[#1E40AF]/50 hover:bg-[#F6F5F2] transition-colors cursor-pointer"
                  >
                    <div className="text-[#141518] font-semibold truncate">{sc.label}</div>
                    <div className="text-[11px] font-mono tabular-nums text-[#6B6E76]">
                      {sc.kelvin}K · {sc.brightness}%
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[#E4E1DA] pt-5 space-y-4">
              <h3 className="text-sm font-semibold text-[#141518]">Regolazione Luminosità</h3>

              <SliderControl
                label="Luminosità Generale"
                value={lighting.brightness}
                min={40}
                max={160}
                unit="%"
                onChange={(v) => onUpdateLighting({ brightness: v })}
              />
              <SliderControl
                label="Contrasto Architettonico"
                value={lighting.contrast}
                min={60}
                max={150}
                unit="%"
                onChange={(v) => onUpdateLighting({ contrast: v })}
              />
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-[#34363C]">Temperatura Luce</span>
                  <span className="font-mono tabular-nums text-[#141518]">
                    {lighting.kelvin}K
                  </span>
                </div>
                <input
                  type="range"
                  min={2200}
                  max={6500}
                  step={50}
                  value={lighting.kelvin}
                  onChange={(e) => onUpdateLighting({ kelvin: Number(e.target.value) })}
                  className="w-full studio-slider"
                />
                <div
                  className="mt-1.5 h-1.5 rounded-full"
                  style={{
                    background:
                      'linear-gradient(90deg, #F59E0B 0%, #FDE68A 42%, #F8FAFC 70%, #93C5FD 100%)',
                  }}
                />
              </div>

              <SliderControl
                label="Chiaroscuro Perimetrale"
                value={lighting.vignette}
                min={0}
                max={80}
                unit="%"
                onChange={(v) => onUpdateLighting({ vignette: v })}
              />
              <SliderControl
                label="Luce Diffusa Ambientale"
                value={lighting.ambientFill}
                min={0}
                max={60}
                unit="%"
                onChange={(v) => onUpdateLighting({ ambientFill: v })}
              />
            </div>

            {/* Multi-Point Light Sources */}
            <div className="border-t border-[#E4E1DA] pt-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[#141518]">
                    Punti Luce Multipli ({lightSources.length})
                  </h3>
                  <p className="text-[11px] text-[#6B6E76]">
                    Regola e orienta la luminosità da più sorgenti
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleLightHandles}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showLightHandles
                      ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                      : 'bg-white text-[#1E40AF] border-[#1E40AF]/40 hover:bg-[#1E40AF]/5'
                  }`}
                >
                  {showLightHandles ? 'Nascondi su Foto' : 'Mostra su Foto'}
                </button>
              </div>

              {/* Quick Multi-Light Architectural Schemes */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-[#5C5E66]">
                  Schemi Multi-Punto Rapidi
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {MULTI_LIGHT_SCHEMES.map((scheme) => (
                    <button
                      key={scheme.id}
                      type="button"
                      title={scheme.description}
                      onClick={() => onApplyMultiLightScheme(scheme)}
                      className="px-2.5 py-1.5 text-left text-[11px] font-medium border border-[#E4E1DA] rounded-md hover:border-[#1E40AF]/50 hover:bg-[#FAF9F6] transition-colors cursor-pointer truncate"
                    >
                      {scheme.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add Light Point by Type */}
              <div className="grid grid-cols-4 gap-1 pt-0.5">
                {(
                  [
                    { type: 'faretto', label: '+ Faretto' },
                    { type: 'diffusa', label: '+ Diffusa' },
                    { type: 'finestra', label: '+ Finestra' },
                    { type: 'lineare', label: '+ LED' },
                  ] as { type: LightSourceType; label: string }[]
                ).map((btn) => (
                  <button
                    key={btn.type}
                    type="button"
                    onClick={() => onAddLightSource(btn.type)}
                    className="py-1.5 px-1 text-[11px] font-semibold text-[#1E40AF] bg-[#1E40AF]/5 hover:bg-[#1E40AF]/10 border border-[#1E40AF]/25 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                {lightSources.map((ls) => {
                  const isSelected = ls.id === selectedLightId;
                  const type = ls.type ?? 'diffusa';
                  return (
                    <div
                      key={ls.id}
                      onClick={() => onSelectLight(ls.id)}
                      className={`p-3 border rounded-lg space-y-2.5 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#FAF9F6] border-[#1E40AF]/50'
                          : 'bg-[#FAF9F6]/60 border-[#E4E1DA] hover:border-[#C7C3BA]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#141518] truncate">
                            {ls.label}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-[#6B6E76]">
                            {type} · {ls.enabled ? `${ls.intensity}% · ${ls.kelvin}K` : 'Spento'}
                          </div>
                        </div>
                        <div
                          className="flex items-center gap-1 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onUpdateLightSource(ls.id, { enabled: !ls.enabled })}
                            className="p-1 text-[#52545A] hover:text-[#141518] cursor-pointer"
                            title={ls.enabled ? 'Spegni punto luce' : 'Accendi punto luce'}
                          >
                            {ls.enabled ? (
                              <Eye className="w-3.5 h-3.5 text-[#1E40AF]" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateLightSource(ls.id)}
                            className="p-1 text-[#52545A] hover:text-[#141518] cursor-pointer"
                            title="Duplica punto luce"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          {lightSources.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onRemoveLightSource(ls.id)}
                              className="p-1 text-[#52545A] hover:text-[#DC2626] cursor-pointer"
                              title="Elimina punto luce"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {ls.enabled && (
                        <div
                          className="space-y-2 pt-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* Light Type Switcher */}
                          <div className="grid grid-cols-4 gap-1">
                            {(
                              [
                                { id: 'diffusa', label: 'Diffusa' },
                                { id: 'faretto', label: 'Faretto' },
                                { id: 'finestra', label: 'Finestra' },
                                { id: 'lineare', label: 'LED' },
                              ] as { id: LightSourceType; label: string }[]
                            ).map((t) => (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => onUpdateLightSource(ls.id, { type: t.id })}
                                className={`py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                                  type === t.id
                                    ? 'bg-[#141518] text-white border-[#141518]'
                                    : 'bg-white text-[#52545A] border-[#E4E1DA] hover:text-[#141518]'
                                }`}
                              >
                                {t.label}
                              </button>
                            ))}
                          </div>

                          <SliderControl
                            label="Luminosità Punto"
                            value={ls.intensity}
                            min={0}
                            max={140}
                            unit="%"
                            onChange={(v) => onUpdateLightSource(ls.id, { intensity: v })}
                          />
                          <SliderControl
                            label="Ampiezza Raggio"
                            value={ls.radius}
                            min={12}
                            max={80}
                            unit="%"
                            onChange={(v) => onUpdateLightSource(ls.id, { radius: v })}
                          />
                          {type !== 'diffusa' && (
                            <div className="grid grid-cols-2 gap-2.5">
                              <SliderControl
                                label="Direzione"
                                value={ls.angle ?? 90}
                                min={0}
                                max={360}
                                unit="°"
                                onChange={(v) => onUpdateLightSource(ls.id, { angle: v })}
                              />
                              <SliderControl
                                label="Apertura Cono"
                                value={ls.spread ?? 60}
                                min={20}
                                max={100}
                                unit="%"
                                onChange={(v) => onUpdateLightSource(ls.id, { spread: v })}
                              />
                            </div>
                          )}
                          <SliderControl
                            label="Temperatura"
                            value={ls.kelvin}
                            min={2200}
                            max={6500}
                            step={100}
                            unit="K"
                            onChange={(v) => onUpdateLightSource(ls.id, { kelvin: v })}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ======================== TAB 2: COLORE ======================== */}
        {activeTab === 'colore' && (
          <div className="space-y-6">
            {/* Base Rendering Mode */}
            <div>
              <h3 className="text-sm font-semibold text-[#141518] mb-2.5">
                Base Fotografica & Artistica
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'fotografica', label: 'Fotografia Reale' },
                    { id: 'acquerello', label: 'Acquerello' },
                    { id: 'schizzo', label: 'Schizzo Chiaroscuro' },
                    { id: 'materica', label: 'Pittura Materica' },
                  ] as { id: RenderMode; label: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeRenderMode(m.id)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors whitespace-nowrap cursor-pointer ${
                      renderMode === m.id
                        ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                        : 'bg-white text-[#34363C] border-[#E4E1DA] hover:bg-[#F6F5F2]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Palette & Custom Hex */}
            <div className="border-t border-[#E4E1DA] pt-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#141518]">Palette Pareti & Atmosfera</h3>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Colore personalizzato"
                    value={color.wallColor}
                    onChange={(e) => onUpdateColor({ wallColor: e.target.value })}
                    className="w-6 h-6 rounded border border-[#D4D0C8] cursor-pointer p-0 bg-transparent"
                  />
                  <span className="text-xs font-mono tabular-nums text-[#52545A] uppercase">
                    {color.wallColor}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {ARCHITECTURAL_PALETTE.map((swatch) => {
                  const selected = color.wallColor.toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      title={swatch.name}
                      onClick={() =>
                        onUpdateColor({
                          wallColor: swatch.hex,
                          wallOpacity: color.wallOpacity === 0 ? 34 : color.wallOpacity,
                        })
                      }
                      className={`h-8 rounded-md border transition-transform cursor-pointer ${
                        selected
                          ? 'ring-2 ring-[#1E40AF] ring-offset-2 scale-105 border-[#141518]/30'
                          : 'border-[#D4D0C8] hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>

              <SliderControl
                label="Intensità Cromatica"
                value={color.wallOpacity}
                min={0}
                max={85}
                unit="%"
                onChange={(v) => onUpdateColor({ wallOpacity: v })}
              />

              <div>
                <label className="block text-xs font-medium text-[#34363C] mb-1.5">
                  Fusione Superficie
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'multiply', label: 'Moltiplica (Pittura)' },
                      { id: 'soft-light', label: 'Luce Soffusa' },
                      { id: 'color', label: 'Tonalità Pura' },
                      { id: 'overlay', label: 'Sovrapponi' },
                    ] as { id: ColorBlendMode; label: string }[]
                  ).map((bm) => (
                    <button
                      key={bm.id}
                      type="button"
                      onClick={() => onUpdateColor({ blendMode: bm.id })}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                        color.blendMode === bm.id
                          ? 'bg-[#141518] text-white border-[#141518]'
                          : 'bg-white text-[#34363C] border-[#E4E1DA] hover:bg-[#F6F5F2]'
                      }`}
                    >
                      {bm.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Target Zone Mask */}
            <div className="border-t border-[#E4E1DA] pt-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#141518]">Zona di Applicazione</h3>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'full', label: 'Intero Ambiente' },
                    { id: 'focal-wall', label: 'Parete Focale' },
                    { id: 'lower-band', label: 'Fascia Inferiore' },
                    { id: 'upper-band', label: 'Soffitto & Parte Alta' },
                  ] as { id: ColorTargetZone; label: string }[]
                ).map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => onUpdateColor({ targetZone: z.id })}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                      color.targetZone === z.id
                        ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                        : 'bg-white text-[#34363C] border-[#E4E1DA] hover:bg-[#F6F5F2]'
                    }`}
                  >
                    {z.label}
                  </button>
                ))}
              </div>

              {color.targetZone === 'focal-wall' && (
                <div className="p-3 bg-[#FAF9F6] border border-[#E4E1DA] rounded-lg space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#52545A]">
                      Riquadro Parete Focale (%)
                    </span>
                    <button
                      type="button"
                      onClick={onToggleEditFocalZone}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded border transition-colors whitespace-nowrap cursor-pointer ${
                        editingFocalZone
                          ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                          : 'bg-white text-[#1E40AF] border-[#1E40AF]/40 hover:bg-[#1E40AF]/5'
                      }`}
                    >
                      {editingFocalZone ? 'Fine Modifica' : 'Regola su Foto'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <SliderControl
                      label="Sinistra"
                      value={color.zoneBounds.left}
                      min={0}
                      max={color.zoneBounds.right - 10}
                      unit="%"
                      onChange={(v) =>
                        onUpdateColor({ zoneBounds: { ...color.zoneBounds, left: v } })
                      }
                    />
                    <SliderControl
                      label="Destra"
                      value={color.zoneBounds.right}
                      min={color.zoneBounds.left + 10}
                      max={100}
                      unit="%"
                      onChange={(v) =>
                        onUpdateColor({ zoneBounds: { ...color.zoneBounds, right: v } })
                      }
                    />
                    <SliderControl
                      label="Alto"
                      value={color.zoneBounds.top}
                      min={0}
                      max={color.zoneBounds.bottom - 10}
                      unit="%"
                      onChange={(v) =>
                        onUpdateColor({ zoneBounds: { ...color.zoneBounds, top: v } })
                      }
                    />
                    <SliderControl
                      label="Basso"
                      value={color.zoneBounds.bottom}
                      min={color.zoneBounds.top + 10}
                      max={100}
                      unit="%"
                      onChange={(v) =>
                        onUpdateColor({ zoneBounds: { ...color.zoneBounds, bottom: v } })
                      }
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Global Saturation & Shadow Tint */}
            <div className="border-t border-[#E4E1DA] pt-5 space-y-3">
              <SliderControl
                label="Saturazione Generale"
                value={color.saturation}
                min={20}
                max={160}
                unit="%"
                onChange={(v) => onUpdateColor({ saturation: v })}
              />
              <SliderControl
                label="Profondità Ombre Fredde/Calde"
                value={color.shadowOpacity}
                min={0}
                max={45}
                unit="%"
                onChange={(v) => onUpdateColor({ shadowOpacity: v })}
              />
            </div>
          </div>
        )}

        {/* ======================== TAB 3: ELEMENTI ======================== */}
        {activeTab === 'elementi' && (
          <div className="space-y-6">
            {/* Selected Element Inspector */}
            {selectedElement && (
              <div className="p-3.5 bg-[#FAF9F6] border border-[#1E40AF]/30 rounded-lg space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[#141518]">
                      {selectedElement.name}
                    </div>
                    <div className="text-[11px] text-[#5C5E66]">
                      Elemento selezionato · Trascina su foto
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {selectedElement.supportsLight && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateElement(selectedElement.id, {
                            lightOn: !selectedElement.lightOn,
                          })
                        }
                        className={`p-1.5 rounded border cursor-pointer ${
                          selectedElement.lightOn
                            ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
                            : 'bg-white border-[#E4E1DA] text-[#52545A]'
                        }`}
                        title={selectedElement.lightOn ? 'Spegni luce' : 'Accendi luce'}
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onBringElementForward(selectedElement.id)}
                      className="p-1.5 bg-white border border-[#E4E1DA] rounded text-[#34363C] hover:bg-[#F6F5F2] cursor-pointer"
                      title="Porta avanti"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateElement(selectedElement.id)}
                      className="p-1.5 bg-white border border-[#E4E1DA] rounded text-[#34363C] hover:bg-[#F6F5F2] cursor-pointer"
                      title="Duplica"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveElement(selectedElement.id)}
                      className="p-1.5 bg-white border border-[#E4E1DA] rounded text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                      title="Elimina"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <SliderControl
                    label="Scala Dimensione"
                    value={Math.round(selectedElement.scale * 100)}
                    min={35}
                    max={230}
                    unit="%"
                    onChange={(v) => onUpdateElement(selectedElement.id, { scale: v / 100 })}
                  />
                  <SliderControl
                    label="Rotazione 2D"
                    value={selectedElement.rotation}
                    min={-180}
                    max={180}
                    unit="°"
                    onChange={(v) => onUpdateElement(selectedElement.id, { rotation: v })}
                  />
                  <SliderControl
                    label="Prospettiva Orizzontale (Y)"
                    value={selectedElement.rotateY}
                    min={-65}
                    max={65}
                    unit="°"
                    onChange={(v) => onUpdateElement(selectedElement.id, { rotateY: v })}
                  />
                  <SliderControl
                    label="Prospettiva Verticale (X)"
                    value={selectedElement.rotateX}
                    min={-65}
                    max={65}
                    unit="°"
                    onChange={(v) => onUpdateElement(selectedElement.id, { rotateX: v })}
                  />

                  {/* Quick perspective plane alignment buttons */}
                  <div className="grid grid-cols-4 gap-1 pt-0.5">
                    {[
                      { label: 'Frontale', rx: 0, ry: 0 },
                      { label: 'Lato Sx', rx: 0, ry: 38 },
                      { label: 'Lato Dx', rx: 0, ry: -38 },
                      { label: 'Pavimento', rx: 56, ry: 0 },
                    ].map((plane) => (
                      <button
                        key={plane.label}
                        type="button"
                        onClick={() =>
                          onUpdateElement(selectedElement.id, {
                            rotateX: plane.rx,
                            rotateY: plane.ry,
                          })
                        }
                        className="py-1 px-1.5 text-[11px] font-medium bg-white border border-[#E4E1DA] rounded hover:border-[#1E40AF] text-[#34363C] cursor-pointer whitespace-nowrap"
                      >
                        {plane.label}
                      </button>
                    ))}
                  </div>

                  {selectedElement.customImageUrl ? (
                    <div className="pt-1 space-y-1.5">
                      <span className="block text-xs font-medium text-[#34363C]">
                        Fusione Sfondo Immagine
                      </span>
                      <div className="grid grid-cols-3 gap-1">
                        {(
                          [
                            { id: 'normal', label: 'Normale' },
                            { id: 'multiply', label: 'Scontorna Bianco' },
                            { id: 'screen', label: 'Luce / Vetro' },
                          ] as { id: 'normal' | 'multiply' | 'screen'; label: string }[]
                        ).map((bm) => (
                          <button
                            key={bm.id}
                            type="button"
                            onClick={() =>
                              onUpdateElement(selectedElement.id, {
                                imageBlendMode: bm.id,
                              })
                            }
                            className={`py-1 px-1.5 text-[11px] font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                              (selectedElement.imageBlendMode ?? 'normal') === bm.id
                                ? 'bg-[#141518] text-white border-[#141518]'
                                : 'bg-white text-[#34363C] border-[#E4E1DA] hover:border-[#1E40AF]'
                            }`}
                          >
                            {bm.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#34363C]">Materiale 1</span>
                        <input
                          type="color"
                          value={selectedElement.color}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, { color: e.target.value })
                          }
                          className="w-6 h-6 rounded border border-[#D4D0C8] cursor-pointer p-0"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#34363C]">Materiale 2</span>
                        <input
                          type="color"
                          value={selectedElement.secondaryColor}
                          onChange={(e) =>
                            onUpdateElement(selectedElement.id, {
                              secondaryColor: e.target.value,
                            })
                          }
                          className="w-6 h-6 rounded border border-[#D4D0C8] cursor-pointer p-0"
                        />
                      </div>
                    </div>
                  )}

                  <SliderControl
                    label="Ombra Portata"
                    value={selectedElement.shadow}
                    min={0}
                    max={100}
                    unit="%"
                    onChange={(v) => onUpdateElement(selectedElement.id, { shadow: v })}
                  />
                  <SliderControl
                    label="Opacità"
                    value={selectedElement.opacity}
                    min={15}
                    max={100}
                    unit="%"
                    onChange={(v) => onUpdateElement(selectedElement.id, { opacity: v })}
                  />
                </div>
              </div>
            )}

            {/* Placed Layers Quick List */}
            {elements.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#141518]">
                    Livelli Sovrapposti ({elements.length})
                  </span>
                </div>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {elements.map((el) => (
                    <button
                      key={el.id}
                      type="button"
                      onClick={() => onSelectElement(el.id)}
                      className={`w-full px-2.5 py-1.5 text-xs rounded-md flex items-center justify-between border transition-colors cursor-pointer ${
                        el.id === selectedElementId
                          ? 'bg-[#1E40AF]/10 border-[#1E40AF]/40 text-[#141518] font-semibold'
                          : 'bg-white border-[#E4E1DA] text-[#52545A] hover:bg-[#F6F5F2]'
                      }`}
                    >
                      <span className="truncate">{el.name}</span>
                      <span className="text-[11px] font-mono tabular-nums text-[#6B6E76]">
                        {Math.round(el.scale * 100)}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Upload Custom Image Overlay */}
            <div className="border-t border-[#E4E1DA] pt-4 space-y-3">
              <input
                ref={overlayFileRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadOverlayImage(file);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => overlayFileRef.current?.click()}
                className="w-full py-2.5 px-3 border border-dashed border-[#1E40AF]/60 bg-[#FAF9F6] hover:bg-[#1E40AF]/5 text-[#1E40AF] rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ImagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Aggiungi Tua Immagine su Ambiente</span>
              </button>

              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#141518]">
                  Catalogo Elementi & Dettagli
                </h3>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#EFECE6] rounded-lg">
                {(
                  [
                    { id: 'all', label: 'Tutti' },
                    { id: 'illuminazione', label: 'Luci' },
                    { id: 'parete', label: 'Parete' },
                    { id: 'arredo', label: 'Arredo' },
                  ] as { id: ElementCategory | 'all'; label: string }[]
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setElementFilter(cat.id)}
                    className={`flex-1 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      elementFilter === cat.id
                        ? 'bg-white text-[#141518] shadow-xs'
                        : 'text-[#5C5E66] hover:text-[#141518]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {filteredCatalog.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onAddElement(item.id)}
                    className="group p-2.5 border border-[#E4E1DA] rounded-lg hover:border-[#1E40AF] hover:bg-[#FAF9F6] text-left transition-colors flex flex-col gap-2 cursor-pointer"
                  >
                    <div className="w-full h-16 bg-[#F6F5F2] rounded flex items-center justify-center p-1.5">
                      <DecorativeElementSvg
                        catalogId={item.id}
                        color={item.defaultColor}
                        secondaryColor={item.defaultSecondaryColor}
                        lightOn={Boolean(item.supportsLight)}
                        className="max-h-full max-w-full"
                      />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#141518] leading-snug line-clamp-1">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-[#6B6E76] leading-tight line-clamp-2 mt-0.5">
                        {item.functionNote}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================== TAB 4: PROSPETTIVA ======================== */}
        {activeTab === 'prospettiva' && (
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#141518]">Griglia Prospettica</h3>
                <button
                  type="button"
                  onClick={onResetPerspective}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Calibra su Stanza</span>
                </button>
              </div>

              <div className="flex items-center justify-between py-2 border-y border-[#E4E1DA]">
                <span className="text-xs font-medium text-[#34363C]">
                  Mostra Linee di Fuga su Tela
                </span>
                <button
                  type="button"
                  onClick={() => onUpdatePerspective({ enabled: !perspective.enabled })}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    perspective.enabled
                      ? 'bg-[#1E40AF] text-white'
                      : 'bg-[#EFECE6] text-[#52545A]'
                  }`}
                >
                  {perspective.enabled ? 'Attiva' : 'Disattiva'}
                </button>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-[#E4E1DA]">
                <span className="text-xs font-medium text-[#34363C]">
                  Zone Funzionali della Stanza
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePerspective({
                      showFunctionalZones: !perspective.showFunctionalZones,
                    })
                  }
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    perspective.showFunctionalZones
                      ? 'bg-[#1E40AF] text-white'
                      : 'bg-[#EFECE6] text-[#52545A]'
                  }`}
                >
                  {perspective.showFunctionalZones ? 'Visibili' : 'Nascoste'}
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#34363C] mb-1.5">
                  Metodo Prospettico
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'one-point', label: '1 Punto' },
                      { id: 'two-point', label: '2 Punti' },
                      { id: 'golden', label: 'Sezione Aurea' },
                    ] as { id: PerspectiveMode; label: string }[]
                  ).map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() =>
                        onUpdatePerspective({ mode: pm.id, enabled: true })
                      }
                      className={`py-1.5 px-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                        perspective.mode === pm.id
                          ? 'bg-[#141518] text-white border-[#141518]'
                          : 'bg-white text-[#34363C] border-[#E4E1DA] hover:bg-[#F6F5F2]'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <SliderControl
                  label="Punto di Fuga Orizzontale (X)"
                  value={Math.round(perspective.vpX)}
                  min={5}
                  max={95}
                  unit="%"
                  onChange={(v) => onUpdatePerspective({ vpX: v })}
                />
                <SliderControl
                  label="Altezza Linea d'Orizzonte (Y)"
                  value={Math.round(perspective.vpY)}
                  min={15}
                  max={85}
                  unit="%"
                  onChange={(v) => onUpdatePerspective({ vpY: v, horizonY: v })}
                />
                {perspective.mode === 'two-point' && (
                  <SliderControl
                    label="Secondo Punto di Fuga (X2)"
                    value={Math.round(perspective.vp2X)}
                    min={5}
                    max={95}
                    unit="%"
                    onChange={(v) => onUpdatePerspective({ vp2X: v })}
                  />
                )}
                <SliderControl
                  label="Opacità Tracciato"
                  value={perspective.gridOpacity}
                  min={15}
                  max={90}
                  unit="%"
                  onChange={(v) => onUpdatePerspective({ gridOpacity: v })}
                />
              </div>
            </div>

            {/* Functional Guidance for the Room */}
            <div className="border-t border-[#E4E1DA] pt-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#141518]">
                Aree Funzionali Rilevate
              </h3>
              <p className="text-xs text-[#52545A] leading-relaxed">
                {architecturalGuidance}
              </p>
              <div className="space-y-2.5 pt-1">
                {functionalZones.map((fz) => (
                  <div key={fz.id} className="pb-2.5 border-b border-[#EFECE6] last:border-b-0">
                    <div className="text-xs font-semibold text-[#141518]">{fz.label}</div>
                    <div className="text-xs text-[#5C5E66] mt-0.5">{fz.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (value: number) => void;
}

const SliderControl: React.FC<SliderControlProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
}) => {
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="font-medium text-[#34363C] truncate pr-2">{label}</span>
        <span className="font-mono tabular-nums text-[#141518] shrink-0">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full studio-slider"
      />
    </div>
  );
};
