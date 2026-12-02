import React from 'react';
import { BookmarkPlus, Trash2 } from 'lucide-react';
import { DesignSnapshot, RoomPreset } from '../types/studio';
import { getKelvinLabel } from '../utils/colorAndLight';

interface SavedVariantsStripProps {
  snapshots: DesignSnapshot[];
  activeRoom: RoomPreset;
  roomPresets: RoomPreset[];
  lightingSummary: {
    brightness: number;
    contrast: number;
    kelvin: number;
  };
  dominantHex: string;
  elementsCount: number;
  onSaveSnapshot: () => void;
  onLoadSnapshot: (snapshot: DesignSnapshot) => void;
  onDeleteSnapshot: (id: string) => void;
}

export const SavedVariantsStrip: React.FC<SavedVariantsStripProps> = ({
  snapshots,
  activeRoom,
  roomPresets,
  lightingSummary,
  dominantHex,
  elementsCount,
  onSaveSnapshot,
  onLoadSnapshot,
  onDeleteSnapshot,
}) => {
  return (
    <div className="space-y-8">
      {/* Section: Varianti Salvate */}
      <section id="variants" className="pt-6 border-t border-[#E4E1DA]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#141518]">
              Varianti di Progetto
            </h2>
            <p className="text-sm text-[#5C5E66]">
              Confronta configurazioni di luce, tinta pareti e dettagli sovrapposti.
            </p>
          </div>
          <button
            type="button"
            onClick={onSaveSnapshot}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white border border-[#D4D0C8] hover:border-[#1E40AF] text-[#141518] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookmarkPlus className="w-3.5 h-3.5 text-[#1E40AF]" />
            <span>Salva Variante Attuale</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {snapshots.map((snap) => {
            const room = roomPresets.find((r) => r.id === snap.roomId) ?? activeRoom;
            const isDefault = snap.createdAt === 'Predefinito';
            return (
              <div
                key={snap.id}
                className="group bg-white border border-[#E4E1DA] rounded-xl overflow-hidden hover:border-[#1E40AF]/60 transition-colors flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onLoadSnapshot(snap)}
                  className="text-left flex-1 flex flex-col cursor-pointer"
                >
                  <div className="relative h-36 w-full bg-[#16181A] overflow-hidden">
                    <img
                      src={room.imageUrl}
                      alt={snap.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      style={{
                        filter: `brightness(${snap.lighting.brightness}%) contrast(${snap.lighting.contrast}%)`,
                      }}
                    />
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        backgroundColor: snap.color.wallColor,
                        opacity: (snap.color.wallOpacity / 100) * 0.75,
                        mixBlendMode: snap.color.blendMode,
                      }}
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="text-sm font-semibold text-[#141518] truncate">
                      {snap.name}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#5C5E66] font-mono tabular-nums">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full border border-black/15"
                        style={{ backgroundColor: snap.color.wallColor }}
                      />
                      <span>{snap.lighting.kelvin}K</span>
                      <span aria-hidden="true">·</span>
                      <span>{snap.elements.length} elementi</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{snap.renderMode}</span>
                    </div>
                  </div>
                </button>

                {!isDefault && (
                  <div className="px-4 pb-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onDeleteSnapshot(snap.id)}
                      className="inline-flex items-center gap-1 text-xs text-[#6B6E76] hover:text-[#DC2626] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Elimina</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section: Analisi Luce & Parametri Funzionali */}
      <section id="guide" className="pt-6 border-t border-[#E4E1DA]">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <h2 className="font-display text-2xl font-semibold text-[#141518]">
              Analisi Funzionale
            </h2>
            <p className="text-xs text-[#5C5E66] mt-1 leading-relaxed">
              Parametri illuminotecnici e cromatici attivi per la stanza selezionata.
            </p>
          </div>

          <div className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-white border border-[#E4E1DA] rounded-xl">
              <div className="text-xs text-[#5C5E66]">Funzione Stanza</div>
              <div className="text-base font-semibold text-[#141518] mt-1">
                {activeRoom.functionTitle}
              </div>
              <div className="text-xs text-[#6B6E76] mt-1">
                Target {activeRoom.recommendedKelvin}K
              </div>
            </div>

            <div className="p-4 bg-white border border-[#E4E1DA] rounded-xl">
              <div className="text-xs text-[#5C5E66]">Luce & Temperatura</div>
              <div className="text-base font-semibold font-mono tabular-nums text-[#141518] mt-1">
                {lightingSummary.kelvin}K
              </div>
              <div className="text-xs text-[#6B6E76] mt-1">
                {getKelvinLabel(lightingSummary.kelvin)} · {lightingSummary.brightness}%
              </div>
            </div>

            <div className="p-4 bg-white border border-[#E4E1DA] rounded-xl">
              <div className="text-xs text-[#5C5E66]">Tinta Dominante</div>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className="w-3.5 h-3.5 rounded-sm border border-black/15 shrink-0"
                  style={{ backgroundColor: dominantHex }}
                />
                <span className="text-base font-semibold font-mono tabular-nums text-[#141518] uppercase">
                  {dominantHex}
                </span>
              </div>
              <div className="text-xs text-[#6B6E76] mt-1">
                Contrasto {lightingSummary.contrast}%
              </div>
            </div>

            <div className="p-4 bg-white border border-[#E4E1DA] rounded-xl">
              <div className="text-xs text-[#5C5E66]">Dettagli Sovrapposti</div>
              <div className="text-base font-semibold font-mono tabular-nums text-[#141518] mt-1">
                {elementsCount}
              </div>
              <div className="text-xs text-[#6B6E76] mt-1">
                Livelli interattivi 3D
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
