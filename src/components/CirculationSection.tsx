import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LARGE_CIRCULATION_STEPS, SMALL_CIRCULATION_STEPS } from '../data/heartData';

type CirculationTab = 'kecil' | 'besar' | 'perbandingan';

export default function CirculationSection() {
  const [activeTab, setActiveTab] = useState<CirculationTab>('kecil');
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  const currentSteps =
    activeTab === 'besar' ? LARGE_CIRCULATION_STEPS : SMALL_CIRCULATION_STEPS;

  useEffect(() => {
    if (!isPlaying || activeTab === 'perbandingan') return;

    const timer = window.setInterval(() => {
      setActiveStepIndex((prev) => (prev + 1) % currentSteps.length);
    }, 2400);

    return () => window.clearInterval(timer);
  }, [isPlaying, activeTab, currentSteps.length]);

  const handleTabChange = (tab: CirculationTab) => {
    setActiveTab(tab);
    setActiveStepIndex(0);
  };

  const activeStep = currentSteps[activeStepIndex] ?? currentSteps[0];

  return (
    <section id="materi" className="border-b border-slate-200 bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header + Interactive Segmented Tabs */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              02. Materi Ringkas Biologi SMA Kelas XI
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Sistem Peredaran Darah Kecil &amp; Besar
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Pilih topik peredaran darah"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'kecil'}
              onClick={() => handleTabChange('kecil')}
              className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'kecil'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Peredaran Darah Kecil
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'besar'}
              onClick={() => handleTabChange('besar')}
              className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'besar'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Peredaran Darah Besar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'perbandingan'}
              onClick={() => handleTabChange('perbandingan')}
              className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'perbandingan'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tabel Perbandingan
            </button>
          </div>
        </div>

        {activeTab !== 'perbandingan' ? (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Stage: Interactive Schematic Circulation Visualizer */}
            <div className="lg:col-span-7">
              <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {activeTab === 'kecil'
                        ? 'Skema Peredaran Darah Kecil (Pulmonalis)'
                        : 'Skema Peredaran Darah Besar (Sistemik)'}
                    </h3>
                    <p className="text-xs text-slate-600">
                      {activeTab === 'kecil'
                        ? 'Jalur pendek: Jantung → Paru-paru → Jantung'
                        : 'Jalur panjang: Jantung → Seluruh Tubuh → Jantung'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((prev) => !prev)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Jeda Alur</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Jalankan Alur</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveStepIndex(0);
                        setIsPlaying(true);
                      }}
                      aria-label="Ulangi langkah sirkulasi"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ulang</span>
                    </button>
                  </div>
                </div>

                {/* Schematic SVG Diagram */}
                <div className="mt-5 flex-1 rounded-lg border border-slate-200 bg-white p-4">
                  <svg
                    viewBox="0 0 640 380"
                    className="h-auto w-full"
                    role="img"
                    aria-label="Diagram alur peredaran darah manusia"
                  >
                    {/* Top Node: Paru-paru */}
                    <rect
                      x="220"
                      y="18"
                      width="200"
                      height="56"
                      rx="10"
                      fill={
                        activeTab === 'kecil' && activeStepIndex === 2 ? '#e0f2fe' : '#f8fafc'
                      }
                      stroke={
                        activeTab === 'kecil' && activeStepIndex === 2 ? '#0284c7' : '#cbd5e1'
                      }
                      strokeWidth={activeTab === 'kecil' && activeStepIndex === 2 ? '2.5' : '1.5'}
                    />
                    <text
                      x="320"
                      y="43"
                      textAnchor="middle"
                      className="fill-slate-900 text-[13px] font-bold"
                    >
                      Paru-Paru (Alveolus)
                    </text>
                    <text
                      x="320"
                      y="61"
                      textAnchor="middle"
                      className="fill-slate-500 text-[11px]"
                    >
                      Pertukaran CO₂ keluar &amp; O₂ masuk
                    </text>

                    {/* Pulmonary Path: Bilik Kanan -> Paru-paru (Deoxygenated Blue) */}
                    <path
                      d="M 210 218 C 125 218, 125 46, 218 46"
                      fill="none"
                      stroke={activeTab === 'kecil' ? '#0284c7' : '#cbd5e1'}
                      strokeWidth={activeTab === 'kecil' ? '4' : '2'}
                      className={activeTab === 'kecil' ? 'animate-blood-flow' : ''}
                    />
                    <text
                      x="98"
                      y="130"
                      textAnchor="middle"
                      className="fill-sky-700 text-[11px] font-semibold"
                    >
                      Arteri Pulmonalis
                    </text>
                    <text
                      x="98"
                      y="145"
                      textAnchor="middle"
                      className="fill-slate-500 text-[10px]"
                    >
                      (Kaya CO₂)
                    </text>

                    {/* Pulmonary Return: Paru-paru -> Serambi Kiri (Oxygenated Red) */}
                    <path
                      d="M 422 46 C 515 46, 515 148, 430 148"
                      fill="none"
                      stroke={activeTab === 'kecil' ? '#dc2626' : '#cbd5e1'}
                      strokeWidth={activeTab === 'kecil' ? '4' : '2'}
                      className={activeTab === 'kecil' ? 'animate-blood-flow' : ''}
                    />
                    <text
                      x="540"
                      y="96"
                      textAnchor="middle"
                      className="fill-rose-700 text-[11px] font-semibold"
                    >
                      Vena Pulmonalis
                    </text>
                    <text
                      x="540"
                      y="111"
                      textAnchor="middle"
                      className="fill-slate-500 text-[10px]"
                    >
                      (Kaya O₂)
                    </text>

                    {/* Central Heart 4-Chamber Schematic Box */}
                    <rect
                      x="208"
                      y="112"
                      width="224"
                      height="146"
                      rx="14"
                      fill="#ffffff"
                      stroke="#94a3b8"
                      strokeWidth="1.5"
                    />
                    <line x1="320" y1="112" x2="320" y2="258" stroke="#cbd5e1" strokeWidth="1.5" />
                    <line x1="208" y1="185" x2="432" y2="185" stroke="#cbd5e1" strokeWidth="1.5" />

                    {/* Chamber 1: Serambi Kanan (Top-Left of diagram) */}
                    <rect
                      x="216"
                      y="120"
                      width="96"
                      height="57"
                      rx="8"
                      fill={
                        activeTab === 'besar' && activeStepIndex === 4 ? '#0284c7' : '#e0f2fe'
                      }
                      stroke="#0284c7"
                      strokeWidth="1.5"
                    />
                    <text
                      x="264"
                      y="146"
                      textAnchor="middle"
                      className={`text-[12px] font-bold ${
                        activeTab === 'besar' && activeStepIndex === 4
                          ? 'fill-white'
                          : 'fill-slate-900'
                      }`}
                    >
                      Serambi Kanan
                    </text>
                    <text
                      x="264"
                      y="163"
                      textAnchor="middle"
                      className={`text-[10px] ${
                        activeTab === 'besar' && activeStepIndex === 4
                          ? 'fill-sky-100'
                          : 'fill-sky-800'
                      }`}
                    >
                      Kaya CO₂
                    </text>

                    {/* Chamber 2: Serambi Kiri (Top-Right of diagram) */}
                    <rect
                      x="328"
                      y="120"
                      width="96"
                      height="57"
                      rx="8"
                      fill={
                        activeTab === 'kecil' && activeStepIndex === 4 ? '#dc2626' : '#ffe4e6'
                      }
                      stroke="#dc2626"
                      strokeWidth="1.5"
                    />
                    <text
                      x="376"
                      y="146"
                      textAnchor="middle"
                      className={`text-[12px] font-bold ${
                        activeTab === 'kecil' && activeStepIndex === 4
                          ? 'fill-white'
                          : 'fill-slate-900'
                      }`}
                    >
                      Serambi Kiri
                    </text>
                    <text
                      x="376"
                      y="163"
                      textAnchor="middle"
                      className={`text-[10px] ${
                        activeTab === 'kecil' && activeStepIndex === 4
                          ? 'fill-rose-100'
                          : 'fill-rose-800'
                      }`}
                    >
                      Kaya O₂
                    </text>

                    {/* Chamber 3: Bilik Kanan (Bottom-Left of diagram) */}
                    <rect
                      x="216"
                      y="193"
                      width="96"
                      height="57"
                      rx="8"
                      fill={
                        activeTab === 'kecil' && activeStepIndex === 0 ? '#0284c7' : '#e0f2fe'
                      }
                      stroke="#0284c7"
                      strokeWidth="1.5"
                    />
                    <text
                      x="264"
                      y="219"
                      textAnchor="middle"
                      className={`text-[12px] font-bold ${
                        activeTab === 'kecil' && activeStepIndex === 0
                          ? 'fill-white'
                          : 'fill-slate-900'
                      }`}
                    >
                      Bilik Kanan
                    </text>
                    <text
                      x="264"
                      y="236"
                      textAnchor="middle"
                      className={`text-[10px] ${
                        activeTab === 'kecil' && activeStepIndex === 0
                          ? 'fill-sky-100'
                          : 'fill-sky-800'
                      }`}
                    >
                      Pompa ke Paru
                    </text>

                    {/* Chamber 4: Bilik Kiri (Bottom-Right of diagram) */}
                    <rect
                      x="328"
                      y="193"
                      width="96"
                      height="57"
                      rx="8"
                      fill={
                        activeTab === 'besar' && activeStepIndex === 0 ? '#dc2626' : '#ffe4e6'
                      }
                      stroke="#dc2626"
                      strokeWidth="1.5"
                    />
                    <text
                      x="376"
                      y="219"
                      textAnchor="middle"
                      className={`text-[12px] font-bold ${
                        activeTab === 'besar' && activeStepIndex === 0
                          ? 'fill-white'
                          : 'fill-slate-900'
                      }`}
                    >
                      Bilik Kiri
                    </text>
                    <text
                      x="376"
                      y="236"
                      textAnchor="middle"
                      className={`text-[10px] ${
                        activeTab === 'besar' && activeStepIndex === 0
                          ? 'fill-rose-100'
                          : 'fill-rose-800'
                      }`}
                    >
                      Pompa ke Tubuh
                    </text>

                    {/* Systemic Path: Bilik Kiri -> Seluruh Tubuh (Oxygenated Red) */}
                    <path
                      d="M 432 222 C 520 222, 520 334, 422 334"
                      fill="none"
                      stroke={activeTab === 'besar' ? '#dc2626' : '#cbd5e1'}
                      strokeWidth={activeTab === 'besar' ? '4' : '2'}
                      className={activeTab === 'besar' ? 'animate-blood-flow' : ''}
                    />
                    <text
                      x="542"
                      y="274"
                      textAnchor="middle"
                      className="fill-rose-700 text-[11px] font-semibold"
                    >
                      Aorta &amp; Arteri
                    </text>
                    <text
                      x="542"
                      y="289"
                      textAnchor="middle"
                      className="fill-slate-500 text-[10px]"
                    >
                      (Kaya O₂)
                    </text>

                    {/* Systemic Return: Seluruh Tubuh -> Serambi Kanan (Deoxygenated Blue) */}
                    <path
                      d="M 218 334 C 120 334, 120 148, 210 148"
                      fill="none"
                      stroke={activeTab === 'besar' ? '#0284c7' : '#cbd5e1'}
                      strokeWidth={activeTab === 'besar' ? '4' : '2'}
                      className={activeTab === 'besar' ? 'animate-blood-flow' : ''}
                    />
                    <text
                      x="96"
                      y="246"
                      textAnchor="middle"
                      className="fill-sky-700 text-[11px] font-semibold"
                    >
                      Vena Kava
                    </text>
                    <text
                      x="96"
                      y="261"
                      textAnchor="middle"
                      className="fill-slate-500 text-[10px]"
                    >
                      (Kaya CO₂)
                    </text>

                    {/* Bottom Node: Seluruh Tubuh */}
                    <rect
                      x="210"
                      y="306"
                      width="220"
                      height="56"
                      rx="10"
                      fill={
                        activeTab === 'besar' && activeStepIndex === 2 ? '#ffe4e6' : '#f8fafc'
                      }
                      stroke={
                        activeTab === 'besar' && activeStepIndex === 2 ? '#dc2626' : '#cbd5e1'
                      }
                      strokeWidth={activeTab === 'besar' && activeStepIndex === 2 ? '2.5' : '1.5'}
                    />
                    <text
                      x="320"
                      y="331"
                      textAnchor="middle"
                      className="fill-slate-900 text-[13px] font-bold"
                    >
                      Seluruh Jaringan Tubuh
                    </text>
                    <text
                      x="320"
                      y="349"
                      textAnchor="middle"
                      className="fill-slate-500 text-[11px]"
                    >
                      O₂ diserap sel · CO₂ dilepas ke darah
                    </text>
                  </svg>
                </div>

                {/* Live Step Highlight Banner */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular font-semibold text-slate-900">
                      Tahap {activeStep.step}:
                    </span>
                    <span className="font-semibold text-slate-900">{activeStep.structure}</span>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      activeStep.bloodType === 'oxygenated' ? 'text-rose-700' : 'text-sky-700'
                    }`}
                  >
                    {activeStep.bloodLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Deck: Step-by-Step Pathway Cards */}
            <div className="lg:col-span-5">
              <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Urutan Aliran Darah (Klik untuk menyorot)
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {activeTab === 'kecil'
                      ? 'Peredaran darah kecil bertujuan menukar CO₂ dengan O₂ di paru-paru.'
                      : 'Peredaran darah besar bertujuan menyuplai O₂ dan nutrisi ke seluruh sel tubuh.'}
                  </p>

                  <ol className="mt-4 space-y-2.5">
                    {currentSteps.map((step, idx) => {
                      const isCurrent = idx === activeStepIndex;
                      return (
                        <li key={step.step}>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveStepIndex(idx);
                              setIsPlaying(false);
                            }}
                            className={`w-full rounded-lg border p-3 text-left transition-colors duration-150 cursor-pointer ${
                              isCurrent
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`font-mono-tabular inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-semibold ${
                                    isCurrent
                                      ? 'bg-white/20 text-white'
                                      : 'bg-white text-slate-700 border border-slate-300'
                                  }`}
                                >
                                  {step.step}
                                </span>
                                <span className="text-sm font-semibold">{step.structure}</span>
                              </div>
                              <span
                                className={`text-[11px] font-semibold ${
                                  isCurrent
                                    ? 'text-slate-200'
                                    : step.bloodType === 'oxygenated'
                                    ? 'text-rose-700'
                                    : 'text-sky-700'
                                }`}
                              >
                                {step.bloodLabel}
                              </span>
                            </div>
                            <p
                              className={`mt-1.5 text-xs leading-relaxed ${
                                isCurrent ? 'text-slate-200' : 'text-slate-600'
                              }`}
                            >
                              {step.description}
                            </p>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Quick Formula Summary */}
                <div className="mt-5 border-t border-slate-200 pt-4 text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">Ringkasan Jalur: </span>
                  {activeTab === 'kecil' ? (
                    <span className="inline-flex flex-wrap items-center gap-1">
                      Bilik Kanan <ArrowRight className="h-3 w-3" aria-hidden="true" /> Arteri
                      Pulmonalis <ArrowRight className="h-3 w-3" aria-hidden="true" /> Paru-paru{' '}
                      <ArrowRight className="h-3 w-3" aria-hidden="true" /> Vena Pulmonalis{' '}
                      <ArrowRight className="h-3 w-3" aria-hidden="true" /> Serambi Kiri
                    </span>
                  ) : (
                    <span className="inline-flex flex-wrap items-center gap-1">
                      Bilik Kiri <ArrowRight className="h-3 w-3" aria-hidden="true" /> Aorta{' '}
                      <ArrowRight className="h-3 w-3" aria-hidden="true" /> Seluruh Tubuh{' '}
                      <ArrowRight className="h-3 w-3" aria-hidden="true" /> Vena Kava{' '}
                      <ArrowRight className="h-3 w-3" aria-hidden="true" /> Serambi Kanan
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Comparison Table Tab */
          <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                    <th className="px-5 py-3.5">Aspek Pembanding</th>
                    <th className="px-5 py-3.5 text-sky-800">
                      Peredaran Darah Kecil (Pulmonalis)
                    </th>
                    <th className="px-5 py-3.5 text-rose-800">
                      Peredaran Darah Besar (Sistemik)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  <tr>
                    <td className="px-5 py-4 font-semibold text-slate-900">Tujuan Utama</td>
                    <td className="px-5 py-4">
                      Melepaskan CO₂ dan mengikat oksigen (O₂) di paru-paru.
                    </td>
                    <td className="px-5 py-4">
                      Mengedarkan O₂ dan nutrisi ke seluruh sel tubuh serta mengangkut CO₂ sisa
                      metabolisme.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-semibold text-slate-900">Ruang Pemompa Awal</td>
                    <td className="px-5 py-4">Bilik Kanan (Ventrikel Dekster)</td>
                    <td className="px-5 py-4">Bilik Kiri (Ventrikel Sinister)</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-semibold text-slate-900">Pembuluh Keluar</td>
                    <td className="px-5 py-4">Arteri Pulmonalis (membawa darah kaya CO₂)</td>
                    <td className="px-5 py-4">Aorta (membawa darah kaya O₂)</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-semibold text-slate-900">Pembuluh Masuk</td>
                    <td className="px-5 py-4">Vena Pulmonalis (membawa darah kaya O₂)</td>
                    <td className="px-5 py-4">
                      Vena Kava Superior &amp; Inferior (membawa darah kaya CO₂)
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-semibold text-slate-900">Ruang Penerima Akhir</td>
                    <td className="px-5 py-4">Serambi Kiri (Atrium Sinister)</td>
                    <td className="px-5 py-4">Serambi Kanan (Atrium Dekster)</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-semibold text-slate-900">Tekanan &amp; Jarak</td>
                    <td className="px-5 py-4">Tekanan lebih rendah karena jarak jantung–paru dekat.</td>
                    <td className="px-5 py-4">
                      Tekanan sangat tinggi agar darah mencapai ujung kepala hingga kaki.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
