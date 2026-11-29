import { useEffect, useState } from 'react';
import CirculationSection from './components/CirculationSection';
import HeartViewerSection from './components/HeartViewerSection';
import HeroSection from './components/HeroSection';
import Navbar, { type NavSectionId } from './components/Navbar';
import QuizSection from './components/QuizSection';
import { HEART_HOTSPOTS } from './data/heartData';

const SECTION_IDS: NavSectionId[] = ['beranda', 'eksplorasi-3d', 'materi', 'kuis'];

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('beranda');
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>(HEART_HOTSPOTS[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id as NavSectionId;
            if (SECTION_IDS.includes(id)) {
              setActiveSection(id);
            }
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.05 }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (sectionId: NavSectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleInspectHotspot = (hotspotId: string) => {
    setSelectedHotspotId(hotspotId);
    scrollToSection('eksplorasi-3d');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar
        activeSection={activeSection}
        onNavigate={scrollToSection}
        onStartLearning={() => scrollToSection('eksplorasi-3d')}
      />

      <main className="flex-1">
        <HeroSection
          onStartLearning={() => scrollToSection('eksplorasi-3d')}
          onGoToMaterials={() => scrollToSection('materi')}
        />

        <HeartViewerSection
          selectedHotspotId={selectedHotspotId}
          onSelectHotspot={setSelectedHotspotId}
        />

        <CirculationSection />

        <QuizSection onInspectHotspot={handleInspectHotspot} />
      </main>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="font-medium text-slate-700">
            BioHeart AR: Sistem Peredaran Darah Manusia <span aria-hidden="true">·</span> Biologi
            SMA Kelas XI
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#beranda"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('beranda');
              }}
              className="hover:text-slate-900"
            >
              Beranda
            </a>
            <a
              href="#eksplorasi-3d"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('eksplorasi-3d');
              }}
              className="hover:text-slate-900"
            >
              Model 3D &amp; AR
            </a>
            <a
              href="#materi"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('materi');
              }}
              className="hover:text-slate-900"
            >
              Materi Sirkulasi
            </a>
            <a
              href="#kuis"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('kuis');
              }}
              className="hover:text-slate-900"
            >
              Kuis Evaluasi
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
