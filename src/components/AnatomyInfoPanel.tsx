import { BookOpen, ChevronLeft, ChevronRight, Eye, Wind, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HEART_HOTSPOTS, type HeartHotspot } from '../data/heartData';

interface AnatomyInfoPanelProps {
  isOpen: boolean;
  selectedHotspotId: string;
  onSelectHotspot: (hotspot: HeartHotspot) => void;
  onFocusInModel: (hotspot: HeartHotspot) => void;
  onClose: () => void;
}

type CategoryFilter = 'all' | 'Ruang Jantung' | 'Pembuluh Darah Besar';

export default function AnatomyInfoPanel({
  isOpen,
  selectedHotspotId,
  onSelectHotspot,
  onFocusInModel,
  onClose,
}: AnatomyInfoPanelProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const detailRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const activeIndex = Math.max(
    0,
    HEART_HOTSPOTS.findIndex((item) => item.id === selectedHotspotId)
  );
  const activePart = HEART_HOTSPOTS[activeIndex] ?? HEART_HOTSPOTS[0];

  const filteredParts =
    filter === 'all'
      ? HEART_HOTSPOTS
      : HEART_HOTSPOTS.filter((item) => item.category === filter);

  const handleSelectItem = (spot: HeartHotspot) => {
    onSelectHotspot(spot);
    requestAnimationFrame(() => {
      detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const handleStep = (direction: -1 | 1) => {
    const nextIdx = (activeIndex + direction + HEART_HOTSPOTS.length) % HEART_HOTSPOTS.length;
    onSelectHotspot(HEART_HOTSPOTS[nextIdx]);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="anatomy-panel-title"
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl">
        {/* Panel Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <BookOpen className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
              <span>Panduan Struktur Anatomi</span>
            </p>
            <h3
              id="anatomy-panel-title"
              className="mt-1 text-lg font-bold tracking-tight text-slate-900 sm:text-xl"
            >
              Informasi Anatomi Jantung
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Klik salah satu dari 8 bagian jantung untuk membaca nama, fungsi, dan penjelasannya.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel Informasi Anatomi Jantung"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="border-b border-slate-200 bg-white px-5 py-3 sm:px-6">
          <div
            role="tablist"
            aria-label="Filter kategori anatomi jantung"
            className="inline-flex w-full items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              onClick={() => setFilter('all')}
              className={`flex-1 min-h-[36px] rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua (8)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'Ruang Jantung'}
              onClick={() => setFilter('Ruang Jantung')}
              className={`flex-1 min-h-[36px] rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filter === 'Ruang Jantung'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ruang Jantung (4)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'Pembuluh Darah Besar'}
              onClick={() => setFilter('Pembuluh Darah Besar')}
              className={`flex-1 min-h-[36px] rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filter === 'Pembuluh Darah Besar'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pembuluh (4)
            </button>
          </div>
        </div>

        {/* Scrollable Content: 8 Clickable Parts + Selected Detail */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Clickable 8-Part Grid */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {filteredParts.map((spot) => {
              const isSelected = spot.id === activePart.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleSelectItem(spot)}
                  aria-pressed={isSelected}
                  className={`flex min-h-[50px] items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className={`font-mono-tabular inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : spot.bloodType === 'oxygenated'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-sky-100 text-sky-700'
                    }`}
                  >
                    {spot.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold leading-tight">{spot.name}</p>
                    <p
                      className={`mt-0.5 truncate text-[11px] ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {spot.bloodLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail Readout for Selected Part */}
          <div
            ref={detailRef}
            className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono-tabular font-semibold text-slate-700">
                Bagian {activePart.number} / 8
              </span>
              <span aria-hidden="true">·</span>
              <span>{activePart.category}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  activePart.bloodType === 'oxygenated' ? 'text-rose-700' : 'text-sky-700'
                }`}
              >
                <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                {activePart.bloodLabel}
              </span>
            </div>

            <h4 className="mt-2 text-xl font-bold text-slate-900">{activePart.name}</h4>
            <p className="text-xs italic text-slate-500">{activePart.latinName}</p>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-500">Fungsi</p>
                <p className="mt-1 text-sm font-medium leading-relaxed text-slate-900">
                  {activePart.functionSummary}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500">Penjelasan</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {activePart.shortExplanation}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                <p className="text-xs font-semibold text-slate-700">
                  Peran Sirkulasi · {activePart.circulationRole}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{activePart.keyFact}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Panel Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Berikutnya</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onFocusInModel(activePart);
              onClose();
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Lihat di Model 3D</span>
          </button>
        </div>
      </div>
    </div>
  );
}
