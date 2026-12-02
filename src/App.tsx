import React, { useEffect, useRef, useState } from 'react';
import {
  Columns2,
  Grid3x3,
  ImagePlus,
  Layers,
  RotateCcw,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import {
  DEFAULT_LIGHT_SOURCES,
  ELEMENT_CATALOG,
  INITIAL_SNAPSHOTS,
  MODERN_STYLES,
  MultiLightScheme,
  ROOM_PRESETS,
} from './data/studioCatalog';
import {
  ColorSettings,
  DesignSnapshot,
  InspectorTab,
  LightingSettings,
  LightSource,
  LightSourceType,
  ModernStyleId,
  PerspectiveSettings,
  PlacedElement,
  RenderMode,
  RoomFunctionId,
  RoomPreset,
} from './types/studio';
import { TopBar } from './components/TopBar';
import { StageViewport } from './components/StageViewport';
import { InspectorPanel } from './components/InspectorPanel';
import { SavedVariantsStrip } from './components/SavedVariantsStrip';
import { exportCompositionToPng } from './utils/colorAndLight';

const STORAGE_KEY = 'atelier_spazio_snapshots_v1';

export default function App() {
  const [rooms, setRooms] = useState<RoomPreset[]>(ROOM_PRESETS);
  const [activeRoomId, setActiveRoomId] = useState<RoomFunctionId>('living');
  const [activeStyleId, setActiveStyleId] = useState<ModernStyleId>('minimalismo-organico');
  const [renderMode, setRenderMode] = useState<RenderMode>('fotografica');
  const [activeTab, setActiveTab] = useState<InspectorTab>('luce');

  const activeRoom = rooms.find((r) => r.id === activeRoomId) ?? rooms[0];
  const activeStyle = MODERN_STYLES.find((s) => s.id === activeStyleId) ?? MODERN_STYLES[0];

  const [lighting, setLighting] = useState<LightingSettings>({
    brightness: 102,
    contrast: 100,
    kelvin: 3400,
    vignette: 16,
    ambientFill: 18,
  });

  const [color, setColor] = useState<ColorSettings>({
    wallColor: '#D4C7B2',
    wallOpacity: 20,
    blendMode: 'soft-light',
    targetZone: 'focal-wall',
    zoneBounds: ROOM_PRESETS[0].focalWallBounds,
    saturation: 98,
    shadowTint: '#3D352E',
    shadowOpacity: 10,
  });

  const [perspective, setPerspective] = useState<PerspectiveSettings>({
    enabled: false,
    mode: 'one-point',
    vpX: ROOM_PRESETS[0].defaultVanishingPoint.x,
    vpY: ROOM_PRESETS[0].defaultVanishingPoint.y,
    vp2X: 84,
    horizonY: ROOM_PRESETS[0].defaultVanishingPoint.y,
    gridOpacity: 45,
    showFunctionalZones: false,
  });

  const [lightSources, setLightSources] = useState<LightSource[]>(
    DEFAULT_LIGHT_SOURCES.living
  );
  const [selectedLightId, setSelectedLightId] = useState<string | null>(
    DEFAULT_LIGHT_SOURCES.living[1]?.id ?? null
  );
  const [showLightHandles, setShowLightHandles] = useState<boolean>(true);
  const [compareMode, setCompareMode] = useState<boolean>(false);

  const [elements, setElements] = useState<PlacedElement[]>([
    {
      id: 'initial-art',
      catalogId: 'wall-art',
      name: 'Quadro Geometrico',
      category: 'parete',
      x: 68,
      y: 34,
      scale: 1.08,
      rotation: 0,
      rotateX: 0,
      rotateY: -3,
      color: '#28394A',
      secondaryColor: '#C57B57',
      opacity: 96,
      shadow: 50,
      lightOn: false,
    },
  ]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [editingFocalZone, setEditingFocalZone] = useState<boolean>(false);

  const [snapshots, setSnapshots] = useState<DesignSnapshot[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DesignSnapshot[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to initial curated presets
    }
    return INITIAL_SNAPSHOTS;
  });

  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const elementsLayerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshots));
    } catch {
      // Ignore storage quota issues
    }
  }, [snapshots]);

  const handleSelectRoom = (roomId: RoomFunctionId) => {
    const nextRoom = rooms.find((r) => r.id === roomId);
    if (!nextRoom) return;
    setActiveRoomId(roomId);
    setSelectedElementId(null);
    setLighting((prev) => ({
      ...prev,
      kelvin: nextRoom.recommendedKelvin,
    }));
    setColor((prev) => ({
      ...prev,
      zoneBounds: nextRoom.focalWallBounds,
    }));
    setPerspective((prev) => ({
      ...prev,
      vpX: nextRoom.defaultVanishingPoint.x,
      vpY: nextRoom.defaultVanishingPoint.y,
      horizonY: nextRoom.defaultVanishingPoint.y,
    }));
    setLightSources(
      DEFAULT_LIGHT_SOURCES[roomId] ?? DEFAULT_LIGHT_SOURCES.living
    );
  };

  const handleApplyModernStyle = (styleId: ModernStyleId) => {
    const style = MODERN_STYLES.find((s) => s.id === styleId);
    if (!style) return;
    setActiveStyleId(styleId);
    setRenderMode(style.renderMode);
    setLighting((prev) => ({ ...prev, ...style.lighting }));
    setColor((prev) => ({ ...prev, ...style.color }));
  };

  const loadCustomRoomFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const customId = `custom-${Date.now()}`;
      const shortName = file.name.replace(/\.[^.]+$/, '').slice(0, 18) || 'Foto Personale';
      const customRoom: RoomPreset = {
        id: customId,
        name: shortName,
        functionTitle: 'Ambiente Caricato',
        description: `Immagine caricata: ${file.name}`,
        imageUrl: reader.result,
        isCustom: true,
        recommendedKelvin: 3800,
        defaultVanishingPoint: { x: 50, y: 48 },
        focalWallBounds: { left: 20, right: 80, top: 10, bottom: 75 },
        functionalZones: [
          {
            id: `${customId}-focal`,
            label: 'Area Focale Principale',
            note: 'Usa "Regola su Foto" in Colore o sposta il Punto di Fuga per calibrare la foto.',
            x: 22,
            y: 14,
            width: 56,
            height: 55,
          },
        ],
        architecturalGuidance:
          'Calibra il Punto di Fuga nella scheda Prospettiva e attiva "Regola su Foto" in Colore per adattare la tinta alla tua parete.',
      };
      setRooms((prev) => [...prev, customRoom]);
      setActiveRoomId(customId);
      setSelectedElementId(null);
      setPerspective((prev) => ({
        ...prev,
        vpX: 50,
        vpY: 48,
        horizonY: 48,
      }));
      setColor((prev) => ({
        ...prev,
        zoneBounds: customRoom.focalWallBounds,
      }));
      setExportStatus(`Immagine "${shortName}" caricata e pronta per le modifiche.`);
      setTimeout(() => setExportStatus(null), 3000);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadCustomPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    loadCustomRoomFile(file);
    e.target.value = '';
  };

  const handleRemoveCustomRoom = (roomId: string) => {
    setRooms((prev) => {
      const next = prev.filter((r) => r.id !== roomId);
      if (activeRoomId === roomId && next.length > 0) {
        setActiveRoomId(next[0].id);
      }
      return next;
    });
  };

  const handleUploadOverlayImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const dataUrl = reader.result;
      const probe = new Image();
      probe.onload = () => {
        const aspect = probe.width / Math.max(1, probe.height);
        const shortName = file.name.replace(/\.[^.]+$/, '').slice(0, 22) || 'Immagine';
        const newEl: PlacedElement = {
          id: `el-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          catalogId: 'custom-image',
          name: shortName,
          category: 'immagine',
          x: 50,
          y: 48,
          scale: 1,
          rotation: 0,
          rotateX: 0,
          rotateY: 0,
          color: '#FFFFFF',
          secondaryColor: '#141518',
          opacity: 100,
          shadow: 40,
          lightOn: false,
          customImageUrl: dataUrl,
          customAspectRatio: aspect,
          imageBlendMode: 'normal',
        };
        setElements((prev) => [...prev, newEl]);
        setSelectedElementId(newEl.id);
        setActiveTab('elementi');
      };
      probe.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleAddElement = (catalogId: string) => {
    const def = ELEMENT_CATALOG.find((item) => item.id === catalogId);
    if (!def) return;
    const newEl: PlacedElement = {
      id: `el-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      catalogId: def.id,
      name: def.name,
      category: def.category,
      x: 50 + (Math.random() * 8 - 4),
      y: def.category === 'illuminazione' ? 28 : def.id === 'furn-rug' ? 78 : 48,
      scale: 1,
      rotation: 0,
      rotateX: def.defaultRotateX ?? 0,
      rotateY: def.defaultRotateY ?? 0,
      color: def.defaultColor,
      secondaryColor: def.defaultSecondaryColor,
      opacity: 96,
      shadow: 50,
      lightOn: Boolean(def.supportsLight),
      supportsLight: def.supportsLight,
    };
    setElements((prev) => [...prev, newEl]);
    setSelectedElementId(newEl.id);
    setActiveTab('elementi');
  };

  const handleSelectElement = (id: string | null) => {
    setSelectedElementId(id);
    if (id !== null) {
      setActiveTab('elementi');
    }
  };

  const handleUpdateElement = (id: string, patch: Partial<PlacedElement>) => {
    setElements((prev) =>
      prev.map((el) => (el.id === id ? { ...el, ...patch } : el))
    );
  };

  const handleBringElementForward = (id: string) => {
    setElements((prev) => {
      const idx = prev.findIndex((el) => el.id === id);
      if (idx === -1 || idx === prev.length - 1) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.push(item);
      return copy;
    });
  };

  const handleDuplicateElement = (id: string) => {
    const orig = elements.find((el) => el.id === id);
    if (!orig) return;
    const dup: PlacedElement = {
      ...orig,
      id: `el-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x: Math.min(90, orig.x + 5),
      y: Math.min(90, orig.y + 4),
    };
    setElements((prev) => [...prev, dup]);
    setSelectedElementId(dup.id);
  };

  const handleRemoveElement = (id: string) => {
    setElements((prev) => prev.filter((el) => el.id !== id));
    if (selectedElementId === id) setSelectedElementId(null);
  };

  const handleAddLightSource = (type: LightSourceType = 'faretto') => {
    const id = `ls-${Date.now()}`;
    const labelMap: Record<LightSourceType, string> = {
      faretto: 'Faretto Direzionale',
      diffusa: 'Luce Diffusa',
      finestra: 'Luce Finestra',
      lineare: 'Taglio LED',
    };
    setLightSources((prev) => [
      ...prev,
      {
        id,
        label: `${labelMap[type]} ${prev.length + 1}`,
        type,
        x: 50 + (prev.length % 3) * 8 - 8,
        y: type === 'faretto' || type === 'lineare' ? 18 : 42,
        radius: type === 'finestra' ? 48 : 38,
        intensity: 48,
        kelvin: type === 'finestra' ? 5000 : 3200,
        angle: type === 'finestra' ? 20 : 90,
        spread: type === 'faretto' ? 52 : 68,
        enabled: true,
      },
    ]);
    setSelectedLightId(id);
    setShowLightHandles(true);
    setActiveTab('luce');
  };

  const handleDuplicateLightSource = (id: string) => {
    const orig = lightSources.find((ls) => ls.id === id);
    if (!orig) return;
    const dupId = `ls-${Date.now()}`;
    setLightSources((prev) => [
      ...prev,
      {
        ...orig,
        id: dupId,
        label: `${orig.label} (Copia)`,
        x: Math.min(90, orig.x + 8),
        y: Math.min(90, orig.y + 6),
      },
    ]);
    setSelectedLightId(dupId);
    setShowLightHandles(true);
  };

  const handleApplyMultiLightScheme = (scheme: MultiLightScheme) => {
    const created: LightSource[] = scheme.sources.map((src, idx) => ({
      ...src,
      id: `ls-${Date.now()}-${idx}`,
    }));
    setLightSources(created);
    setSelectedLightId(created[0]?.id ?? null);
    setLighting((prev) => ({
      ...prev,
      brightness: scheme.globalBrightness,
      kelvin: scheme.globalKelvin,
    }));
    setShowLightHandles(true);
  };

  const handleSaveSnapshot = () => {
    const customCount =
      snapshots.filter((s) => s.createdAt !== 'Predefinito').length + 1;
    const newSnap: DesignSnapshot = {
      id: `snap-${Date.now()}`,
      name: `${activeRoom.name} · Variante ${customCount}`,
      roomId: activeRoomId,
      styleId: activeStyleId,
      renderMode,
      createdAt: new Date().toLocaleTimeString('it-IT', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      lighting: { ...lighting },
      color: { ...color, zoneBounds: { ...color.zoneBounds } },
      perspective: { ...perspective },
      lightSources: lightSources.map((ls) => ({ ...ls })),
      elements: elements.map((el) => ({ ...el })),
    };
    setSnapshots((prev) => [newSnap, ...prev]);
    setExportStatus('Variante salvata in Varianti di Progetto.');
    setTimeout(() => setExportStatus(null), 2800);
  };

  const handleLoadSnapshot = (snap: DesignSnapshot) => {
    if (rooms.some((r) => r.id === snap.roomId)) {
      setActiveRoomId(snap.roomId);
    }
    setActiveStyleId(snap.styleId);
    setRenderMode(snap.renderMode);
    setLighting({ ...snap.lighting });
    setColor({ ...snap.color, zoneBounds: { ...snap.color.zoneBounds } });
    setPerspective({ ...snap.perspective });
    setLightSources(snap.lightSources.map((ls) => ({ ...ls })));
    setElements(snap.elements.map((el) => ({ ...el })));
    setSelectedElementId(null);
    document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDeleteSnapshot = (id: string) => {
    setSnapshots((prev) => prev.filter((s) => s.id !== id));
  };

  const handleResetWorkspace = () => {
    setRenderMode('fotografica');
    setLighting({
      brightness: 100,
      contrast: 100,
      kelvin: activeRoom.recommendedKelvin,
      vignette: 12,
      ambientFill: 15,
    });
    setColor({
      wallColor: '#EAE6DF',
      wallOpacity: 0,
      blendMode: 'soft-light',
      targetZone: 'focal-wall',
      zoneBounds: activeRoom.focalWallBounds,
      saturation: 100,
      shadowTint: '#2E3440',
      shadowOpacity: 0,
    });
    setPerspective({
      enabled: false,
      mode: 'one-point',
      vpX: activeRoom.defaultVanishingPoint.x,
      vpY: activeRoom.defaultVanishingPoint.y,
      vp2X: 84,
      horizonY: activeRoom.defaultVanishingPoint.y,
      gridOpacity: 45,
      showFunctionalZones: false,
    });
    setLightSources(
      DEFAULT_LIGHT_SOURCES[activeRoomId] ?? DEFAULT_LIGHT_SOURCES.living
    );
    setElements([]);
    setSelectedElementId(null);
    setCompareMode(false);
  };

  const handleExport = async () => {
    setIsExporting(true);
    setExportStatus(null);
    try {
      await exportCompositionToPng({
        imageUrl: activeRoom.imageUrl,
        roomName: activeRoom.name,
        styleName: activeStyle.name,
        lighting,
        color,
        renderMode,
        lightSources,
        perspective,
        elements,
        elementContainerEl: elementsLayerRef.current,
      });
      setExportStatus('Tavola esportata in formato PNG.');
    } catch {
      setExportStatus('Esportazione non riuscita: verifica l’immagine caricata.');
    } finally {
      setIsExporting(false);
      setTimeout(() => setExportStatus(null), 3200);
    }
  };

  const scrollToSection = (section: 'stage' | 'rooms' | 'variants' | 'guide') => {
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F2] text-[#141518]">
      <TopBar
        onSelectSection={scrollToSection}
        onExport={handleExport}
        isExporting={isExporting}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-7 space-y-6">
        {/* Room Function & Modern Style Bar */}
        <section
          id="rooms"
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 border-b border-[#E4E1DA]"
        >
          <div className="space-y-2.5">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141518] text-balance">
              Progettazione d’Interni · Luce, Colore e Prospettiva
            </h1>
            <div className="flex flex-wrap items-center gap-1.5">
              {rooms.map((room) => {
                const isActive = room.id === activeRoomId;
                return (
                  <div key={room.id} className="inline-flex items-center">
                    <button
                      type="button"
                      onClick={() => handleSelectRoom(room.id)}
                      className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        room.isCustom ? 'rounded-l-lg border-r-0' : 'rounded-lg'
                      } ${
                        isActive
                          ? 'bg-[#141518] text-white border-[#141518]'
                          : 'bg-white text-[#34363C] border-[#E4E1DA] hover:border-[#141518]/40'
                      }`}
                    >
                      {room.name}
                    </button>
                    {room.isCustom && (
                      <button
                        type="button"
                        aria-label={`Rimuovi ${room.name}`}
                        onClick={() => handleRemoveCustomRoom(room.id)}
                        className={`px-1.5 py-2 text-xs border rounded-r-lg transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#141518] text-white/80 hover:text-white border-[#141518]'
                            : 'bg-white text-[#6B6E76] hover:text-[#DC2626] border-[#E4E1DA]'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadCustomPhoto}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-dashed border-[#B9B4A9] bg-white hover:border-[#1E40AF] text-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Carica Foto Stanza</span>
              </button>
            </div>
          </div>

          {/* Modern Architectural Style Selector */}
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[#5C5E66]">
              Stile Moderno Coordinato
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {MODERN_STYLES.map((st) => {
                const isActive = st.id === activeStyleId;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleApplyModernStyle(st.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                        : 'bg-white text-[#34363C] border-[#E4E1DA] hover:bg-[#FAF9F6]'
                    }`}
                  >
                    {st.name}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Primary Workspace Grid: Stage (Left 8 cols) + Inspector (Right 4 cols) */}
        <section
          id="stage"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-8 space-y-3">
            {/* Stage Quick Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E4E1DA] rounded-xl px-3.5 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCompareMode((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    compareMode
                      ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                      : 'bg-[#FAF9F6] text-[#34363C] border-[#E4E1DA] hover:bg-[#EFECE6]'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Prima / Dopo</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPerspective((p) => ({ ...p, enabled: !p.enabled }))
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    perspective.enabled
                      ? 'bg-[#141518] text-white border-[#141518]'
                      : 'bg-[#FAF9F6] text-[#34363C] border-[#E4E1DA] hover:bg-[#EFECE6]'
                  }`}
                >
                  <Grid3x3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Prospettiva</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPerspective((p) => ({
                      ...p,
                      showFunctionalZones: !p.showFunctionalZones,
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    perspective.showFunctionalZones
                      ? 'bg-[#141518] text-white border-[#141518]'
                      : 'bg-[#FAF9F6] text-[#34363C] border-[#E4E1DA] hover:bg-[#EFECE6]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Zone Funzionali</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !showLightHandles;
                    setShowLightHandles(next);
                    if (next) setActiveTab('luce');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showLightHandles
                      ? 'bg-[#D97706] text-white border-[#D97706]'
                      : 'bg-[#FAF9F6] text-[#34363C] border-[#E4E1DA] hover:bg-[#EFECE6]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Punti Luce ({lightSources.filter((l) => l.enabled).length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#1E40AF]/35 bg-[#1E40AF]/5 text-[#1E40AF] hover:bg-[#1E40AF]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Carica Tua Immagine</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                {exportStatus && (
                  <span className="text-xs font-medium text-[#1E40AF]">
                    {exportStatus}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleResetWorkspace}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#52545A] hover:text-[#141518] rounded-lg hover:bg-[#EFECE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ripristina</span>
                </button>
              </div>
            </div>

            {/* Interactive Canvas Viewport */}
            <StageViewport
              imageUrl={activeRoom.imageUrl}
              roomName={activeRoom.name}
              lighting={lighting}
              color={color}
              renderMode={renderMode}
              lightSources={lightSources}
              perspective={perspective}
              functionalZones={activeRoom.functionalZones}
              elements={elements}
              selectedElementId={selectedElementId}
              selectedLightId={selectedLightId}
              showLightHandles={showLightHandles}
              editingFocalZone={editingFocalZone}
              compareMode={compareMode}
              elementsLayerRef={elementsLayerRef}
              onSelectElement={handleSelectElement}
              onSelectLight={(id) => {
                setSelectedLightId(id);
                if (id) setActiveTab('luce');
              }}
              onUpdateElement={handleUpdateElement}
              onUpdateLightSource={(id, patch) =>
                setLightSources((prev) =>
                  prev.map((ls) => (ls.id === id ? { ...ls, ...patch } : ls))
                )
              }
              onUpdatePerspective={(patch) =>
                setPerspective((prev) => ({ ...prev, ...patch }))
              }
              onUpdateFocalZone={(bounds) =>
                setColor((prev) => ({ ...prev, zoneBounds: bounds }))
              }
              onDropImageFile={loadCustomRoomFile}
            />

            {/* Clean Unboxed Metadata Caption */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C5E66] px-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#141518]">
                  {activeRoom.name}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeRoom.functionTitle}</span>
                <span aria-hidden="true">·</span>
                <span>{activeStyle.name}</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">Resa {renderMode}</span>
              </div>
              <div className="font-mono tabular-nums">
                {lighting.kelvin}K · Lum {lighting.brightness}% · {lightSources.filter((l) => l.enabled).length} punti luce · {elements.length} livelli
              </div>
            </div>
          </div>

          {/* Right Studio Inspector */}
          <div className="lg:col-span-4">
            <InspectorPanel
              activeTab={activeTab}
              onTabChange={setActiveTab}
              lighting={lighting}
              onUpdateLighting={(patch) =>
                setLighting((prev) => ({ ...prev, ...patch }))
              }
              lightSources={lightSources}
              selectedLightId={selectedLightId}
              showLightHandles={showLightHandles}
              onToggleLightHandles={() => setShowLightHandles((v) => !v)}
              onSelectLight={(id) => setSelectedLightId(id)}
              onUpdateLightSource={(id, patch) =>
                setLightSources((prev) =>
                  prev.map((ls) => (ls.id === id ? { ...ls, ...patch } : ls))
                )
              }
              onAddLightSource={handleAddLightSource}
              onDuplicateLightSource={handleDuplicateLightSource}
              onRemoveLightSource={(id) =>
                setLightSources((prev) => prev.filter((ls) => ls.id !== id))
              }
              onApplyMultiLightScheme={handleApplyMultiLightScheme}
              color={color}
              onUpdateColor={(patch) =>
                setColor((prev) => ({ ...prev, ...patch }))
              }
              renderMode={renderMode}
              onChangeRenderMode={setRenderMode}
              perspective={perspective}
              onUpdatePerspective={(patch) =>
                setPerspective((prev) => ({ ...prev, ...patch }))
              }
              onResetPerspective={() =>
                setPerspective((prev) => ({
                  ...prev,
                  vpX: activeRoom.defaultVanishingPoint.x,
                  vpY: activeRoom.defaultVanishingPoint.y,
                  horizonY: activeRoom.defaultVanishingPoint.y,
                }))
              }
              functionalZones={activeRoom.functionalZones}
              architecturalGuidance={activeRoom.architecturalGuidance}
              elements={elements}
              selectedElementId={selectedElementId}
              editingFocalZone={editingFocalZone}
              onToggleEditFocalZone={() => setEditingFocalZone((v) => !v)}
              onAddElement={handleAddElement}
              onUploadOverlayImage={handleUploadOverlayImage}
              onSelectElement={handleSelectElement}
              onUpdateElement={handleUpdateElement}
              onBringElementForward={handleBringElementForward}
              onDuplicateElement={handleDuplicateElement}
              onRemoveElement={handleRemoveElement}
            />
          </div>
        </section>

        {/* Saved Variants & Functional Lighting Summary */}
        <SavedVariantsStrip
          snapshots={snapshots}
          activeRoom={activeRoom}
          roomPresets={rooms}
          lightingSummary={{
            brightness: lighting.brightness,
            contrast: lighting.contrast,
            kelvin: lighting.kelvin,
          }}
          dominantHex={color.wallColor}
          elementsCount={elements.length}
          onSaveSnapshot={handleSaveSnapshot}
          onLoadSnapshot={handleLoadSnapshot}
          onDeleteSnapshot={handleDeleteSnapshot}
        />
      </main>

      <footer className="mt-10 border-t border-[#E4E1DA] bg-[#FAF9F6]">
        <div className="max-w-[1440px] mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5C5E66]">
          <span className="font-display text-base font-semibold text-[#141518]">
            Atelier Spazio
          </span>
          <span>
            Progettazione d’interni su base fotografica e artistica · Gestione luce, colore e prospettiva
          </span>
        </div>
      </footer>
    </div>
  );
}
