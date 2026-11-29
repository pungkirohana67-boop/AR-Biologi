import { ArrowRight, HeartPulse } from 'lucide-react';
import { useState } from 'react';
import heroBioheartImg from '../assets/images/hero_bioheart_anatomy_1795964408359.jpg';

interface HeroSectionProps {
  onStartLearning: () => void;
  onGoToMaterials: () => void;
}

const OVERVIEW_ITEMS = [
  {
    index: '01',
    title: 'Model 3D Anatomi GLB',
    detail: 'Putar dan perbesar jantung manusia 360 derajat secara langsung.',
  },
  {
    index: '02',
    title: '8 Hotspot Interaktif',
    detail: 'Kenali 4 ruang jantung dan 4 pembuluh darah utama beserta fungsinya.',
  },
  {
    index: '03',
    title: 'Mode AR di Ponsel',
    detail: 'Proyeksikan model jantung ke meja belajar melalui kamera smartphone.',
  },
  {
    index: '04',
    title: 'Materi & Kuis 5 Soal',
    detail: 'Pahami peredaran darah kecil-besar lalu uji pemahaman dengan skor instan.',
  },
];

export default function HeroSection({ onStartLearning, onGoToMaterials }: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="beranda" className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Title, Context, Primary CTA */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-sm font-medium text-slate-500">
              Biologi SMA Kelas XI <span aria-hidden="true">·</span> Sistem Sirkulasi{' '}
              <span aria-hidden="true">·</span> Media Web 3D &amp; AR
            </p>

            <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl lg:leading-[1.12]">
              BioHeart AR: Sistem Peredaran Darah Manusia
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Pelajari struktur anatomi jantung manusia secara visual dan interaktif. Amati posisi
              serambi, bilik, serta pembuluh darah utama dalam model 3D, aktifkan tampilan
              Augmented Reality di ponsel, dan pahami alur peredaran darah kecil maupun besar.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartLearning}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Mulai Belajar</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onGoToMaterials}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Pelajari Peredaran Darah
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 pt-6 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-rose-600" aria-hidden="true" />
                <span>Merah: Darah Kaya Oksigen (O₂)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-sky-600" aria-hidden="true" />
                <span>Biru: Darah Kaya Karbon Dioksida (CO₂)</span>
              </div>
            </div>
          </div>

          {/* Right Column: High-Fidelity Scientific Heart Visual */}
          <div className="lg:col-span-5">
            <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <div className="relative flex-1 min-h-[260px] bg-white">
                {!imgFailed ? (
                  <img
                    src={heroBioheartImg}
                    alt="Ilustrasi ilmiah anatomi jantung manusia menunjukkan pembuluh darah kaya oksigen berwarna merah dan pembuluh darah kaya karbon dioksida berwarna biru"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-contain p-4 lg:h-full"
                  />
                ) : (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-50 to-rose-50 p-6 text-center">
                    <HeartPulse className="h-12 w-12 text-rose-600" aria-hidden="true" />
                    <p className="text-sm font-semibold text-slate-800">
                      Anatomi Jantung Manusia
                    </p>
                    <p className="text-xs text-slate-500">
                      4 Ruang Jantung &amp; 4 Pembuluh Darah Utama
                    </p>
                  </div>
                )}
              </div>
              <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                Tampak Anterior Jantung <span aria-hidden="true">·</span> Model 3D tersedia dalam
                format <span className="font-mono-tabular font-medium text-slate-800">model_biologi.glb</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-Column Curriculum Overview Strip */}
        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-slate-200 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {OVERVIEW_ITEMS.map((item) => (
            <div key={item.index} className="flex flex-col gap-1.5">
              <span className="font-mono-tabular text-xs font-semibold text-rose-600">
                {item.index}.
              </span>
              <h2 className="text-base font-semibold text-slate-900">{item.title}</h2>
              <p className="text-sm leading-relaxed text-slate-600">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
