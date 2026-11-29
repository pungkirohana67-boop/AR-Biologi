export type BloodType = 'oxygenated' | 'deoxygenated' | 'mixed';

export type HotspotAlign = 'left' | 'right' | 'top' | 'top-right';

export interface HeartHotspot {
  id: string;
  slotName: string;
  number: number;
  name: string;
  latinName: string;
  category: 'Ruang Jantung' | 'Pembuluh Darah Besar';
  bloodType: Exclude<BloodType, 'mixed'>;
  bloodLabel: string;
  surface: string;
  position: string;
  normal: string;
  align: HotspotAlign;
  cameraOrbit: string;
  cameraTarget: string;
  functionSummary: string;
  shortExplanation: string;
  keyFact: string;
  circulationRole: string;
}

export interface CirculationStep {
  step: number;
  structure: string;
  bloodType: Exclude<BloodType, 'mixed'>;
  bloodLabel: string;
  description: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  relatedHotspotId: string;
}

export const HEART_HOTSPOTS: HeartHotspot[] = [
  {
    id: 'serambi-kanan',
    slotName: 'hotspot-4',
    number: 1,
    name: 'Serambi Kanan',
    latinName: 'Atrium Kanan (Atrium Dekster)',
    category: 'Ruang Jantung',
    bloodType: 'deoxygenated',
    bloodLabel: 'Darah Kaya CO₂',
    surface: '0 0 9767 9755 9498 1609.315 -599.051 -1009.264',
    position: '-0.60m 0.22m 0.16m',
    normal: '-0.85 0.15 0.50',
    align: 'left',
    cameraOrbit: '-36deg 76deg 66%',
    cameraTarget: '-0.34m 0.22m 0.10m',
    functionSummary:
      'Menerima darah miskin oksigen dari seluruh tubuh melalui vena kava superior dan vena kava inferior.',
    shortExplanation:
      'Serambi kanan merupakan ruang jantung yang menerima darah miskin oksigen dari seluruh tubuh melalui vena kava superior dan vena kava inferior, sebelum dialirkan menuju bilik kanan melewati katup trikuspidalis.',
    keyFact:
      'Memiliki dinding lebih tipis dibanding bilik karena hanya memompa darah dalam jarak pendek ke bilik kanan.',
    circulationRole: 'Titik akhir Peredaran Darah Besar',
  },
  {
    id: 'serambi-kiri',
    slotName: 'hotspot-5',
    number: 2,
    name: 'Serambi Kiri',
    latinName: 'Atrium Kiri (Atrium Sinister)',
    category: 'Ruang Jantung',
    bloodType: 'oxygenated',
    bloodLabel: 'Darah Kaya O₂',
    surface: '0 0 15403 15347 15391 -3631.456 4050.333 -417.877',
    position: '0.46m 0.10m 0.22m',
    normal: '0.76 0.14 0.63',
    align: 'right',
    cameraOrbit: '38deg 76deg 66%',
    cameraTarget: '0.32m 0.20m 0.00m',
    functionSummary:
      'Menerima darah kaya oksigen dari paru-paru melalui vena pulmonalis dan meneruskannya ke bilik kiri.',
    shortExplanation:
      'Serambi kiri menerima darah kaya oksigen dari paru-paru melalui vena pulmonalis, kemudian meneruskannya ke bilik kiri melewati katup bikuspidalis (mitral).',
    keyFact:
      'Dipisahkan dari serambi kanan oleh sekat septum interatrial agar darah kaya O₂ dan CO₂ tidak bercampur.',
    circulationRole: 'Titik akhir Peredaran Darah Kecil',
  },
  {
    id: 'bilik-kanan',
    slotName: 'hotspot-6',
    number: 3,
    name: 'Bilik Kanan',
    latinName: 'Ventrikel Kanan (Ventrikel Dekster)',
    category: 'Ruang Jantung',
    bloodType: 'deoxygenated',
    bloodLabel: 'Darah Kaya CO₂',
    surface: '0 0 2455 2437 2439 -850.136 368.626 482.510',
    position: '-0.34m -0.34m 0.42m',
    normal: '-0.50 -0.22 0.84',
    align: 'left',
    cameraOrbit: '-22deg 86deg 66%',
    cameraTarget: '-0.16m -0.22m 0.14m',
    functionSummary:
      'Memompa darah miskin oksigen menuju paru-paru melalui arteri pulmonalis.',
    shortExplanation:
      'Bilik kanan berfungsi memompa darah miskin oksigen menuju paru-paru melalui arteri pulmonalis untuk menjalani pertukaran gas di alveolus.',
    keyFact:
      'Dinding ototnya sedang karena tekanan pompa ke paru-paru relatif rendah dibanding pompa ke seluruh tubuh.',
    circulationRole: 'Titik awal Peredaran Darah Kecil',
  },
  {
    id: 'bilik-kiri',
    slotName: 'hotspot-7',
    number: 4,
    name: 'Bilik Kiri',
    latinName: 'Ventrikel Kiri (Ventrikel Sinister)',
    category: 'Ruang Jantung',
    bloodType: 'oxygenated',
    bloodLabel: 'Darah Kaya O₂',
    surface: '0 0 6286 6213 6285 1702.198 1404.961 -3106.159',
    position: '0.36m -0.44m 0.34m',
    normal: '0.58 -0.24 0.78',
    align: 'right',
    cameraOrbit: '28deg 88deg 66%',
    cameraTarget: '0.18m -0.26m 0.12m',
    functionSummary:
      'Memompa darah kaya oksigen ke seluruh tubuh melalui aorta.',
    shortExplanation:
      'Bilik kiri memiliki dinding otot paling tebal dan berfungsi memompa darah kaya oksigen ke seluruh tubuh melalui aorta agar mampu menjangkau ujung kepala hingga kaki.',
    keyFact:
      'Ketebalan dindingnya sekitar 2–3 kali lipat lebih tebal dibandingkan dinding bilik kanan.',
    circulationRole: 'Titik awal Peredaran Darah Besar',
  },
  {
    id: 'aorta',
    slotName: 'hotspot-8',
    number: 5,
    name: 'Aorta',
    latinName: 'Arteri Utama Sistemik',
    category: 'Pembuluh Darah Besar',
    bloodType: 'oxygenated',
    bloodLabel: 'Darah Kaya O₂',
    surface: '0 0 4145 4185 4294 1449.378 1681.584 -3129.962',
    position: '0.02m 0.84m 0.08m',
    normal: '0.05 0.70 0.71',
    align: 'top',
    cameraOrbit: '10deg 66deg 68%',
    cameraTarget: '0.02m 0.66m 0.00m',
    functionSummary:
      'Membawa darah kaya oksigen dari bilik kiri menuju seluruh tubuh.',
    shortExplanation:
      'Aorta merupakan pembuluh darah arteri terbesar yang membawa darah kaya oksigen dari bilik kiri menuju seluruh tubuh melalui lengkungan arkus aorta dan cabang-cabangnya.',
    keyFact:
      'Memiliki dinding elastis yang tebal untuk menahan tekanan darah sistolik tertinggi dari bilik kiri.',
    circulationRole: 'Jalur utama Peredaran Darah Besar',
  },
  {
    id: 'arteri-pulmonalis',
    slotName: 'hotspot-9',
    number: 6,
    name: 'Arteri Pulmonalis',
    latinName: 'Truncus Pulmonalis',
    category: 'Pembuluh Darah Besar',
    bloodType: 'deoxygenated',
    bloodLabel: 'Darah Kaya CO₂',
    surface: '0 0 1734 16462 16461 -1532.839 -2797.757 4331.596',
    position: '0.16m 0.56m 0.18m',
    normal: '0.20 0.45 0.87',
    align: 'top-right',
    cameraOrbit: '8deg 72deg 66%',
    cameraTarget: '0.04m 0.44m 0.12m',
    functionSummary:
      'Membawa darah miskin oksigen dari bilik kanan menuju paru-paru untuk pertukaran gas.',
    shortExplanation:
      'Arteri pulmonalis membawa darah miskin oksigen dari bilik kanan menuju paru-paru untuk mengalami pertukaran gas karbon dioksida dengan oksigen.',
    keyFact:
      'Pengecualian penting: disebut arteri karena membawa darah keluar dari jantung, meski isinya kaya CO₂.',
    circulationRole: 'Jalur keluar Peredaran Darah Kecil',
  },
  {
    id: 'vena-pulmonalis',
    slotName: 'hotspot-10',
    number: 7,
    name: 'Vena Pulmonalis',
    latinName: 'Venae Pulmonales',
    category: 'Pembuluh Darah Besar',
    bloodType: 'oxygenated',
    bloodLabel: 'Darah Kaya O₂',
    surface: '0 0 10695 10697 10694 -1070.609 6757.071 -5685.462',
    position: '0.64m 0.36m -0.12m',
    normal: '0.84 0.22 0.50',
    align: 'right',
    cameraOrbit: '64deg 76deg 68%',
    cameraTarget: '0.42m 0.28m -0.10m',
    functionSummary:
      'Membawa darah kaya oksigen dari paru-paru menuju serambi kiri jantung.',
    shortExplanation:
      'Vena pulmonalis membawa darah kaya oksigen dari paru-paru menuju serambi kiri jantung setelah proses pengikatan O₂ di alveolus.',
    keyFact:
      'Satu-satunya pembuluh balik (vena) pada orang dewasa yang mengangkut darah kaya oksigen.',
    circulationRole: 'Jalur masuk Peredaran Darah Kecil',
  },
  {
    id: 'vena-kava',
    slotName: 'hotspot-11',
    number: 8,
    name: 'Vena Kava',
    latinName: 'Vena Cava Superior & Inferior',
    category: 'Pembuluh Darah Besar',
    bloodType: 'deoxygenated',
    bloodLabel: 'Darah Kaya CO₂',
    surface: '0 0 10335 10328 10340 -1860.025 5140.274 -3279.249',
    position: '-0.44m 0.76m 0.08m',
    normal: '-0.68 0.28 0.68',
    align: 'left',
    cameraOrbit: '-48deg 72deg 68%',
    cameraTarget: '-0.38m 0.44m 0.02m',
    functionSummary:
      'Membawa darah miskin oksigen dari seluruh tubuh menuju serambi kanan.',
    shortExplanation:
      'Vena kava membawa darah miskin oksigen dari seluruh tubuh menuju serambi kanan melalui dua cabang utama: Vena Kava Superior (tubuh bagian atas) dan Vena Kava Inferior (tubuh bagian bawah).',
    keyFact:
      'Bertekanan rendah sehingga memiliki katup vena di sepanjang jalur tubuh untuk mencegah aliran balik.',
    circulationRole: 'Jalur balik Peredaran Darah Besar',
  },
];

export const SMALL_CIRCULATION_STEPS: CirculationStep[] = [
  {
    step: 1,
    structure: 'Bilik Kanan',
    bloodType: 'deoxygenated',
    bloodLabel: 'Darah Kaya CO₂',
    description: 'Bilik kanan berkontraksi memompa darah kotor menuju pembuluh arteri pulmonalis.',
  },
  {
    step: 2,
    structure: 'Arteri Pulmonalis',
    bloodType: 'deoxygenated',
    bloodLabel: 'Darah Kaya CO₂',
    description: 'Membawa darah kaya CO₂ keluar dari jantung menuju paru-paru kanan dan kiri.',
  },
  {
    step: 3,
    structure: 'Kapiler Alveolus Paru-Paru',
    bloodType: 'oxygenated',
    bloodLabel: 'Pertukaran CO₂ → O₂',
    description: 'CO₂ dilepas ke alveolus untuk dihembuskan, sedangkan O₂ diikat oleh eritrosit (hemoglobin).',
  },
  {
    step: 4,
    structure: 'Vena Pulmonalis',
    bloodType: 'oxygenated',
    bloodLabel: 'Darah Kaya O₂',
    description: 'Mengalirkan darah segar kaya O₂ dari paru-paru kembali menuju jantung.',
  },
  {
    step: 5,
    structure: 'Serambi Kiri',
    bloodType: 'oxygenated',
    bloodLabel: 'Darah Kaya O₂',
    description: 'Menerima darah kaya O₂ dari vena pulmonalis, siap diteruskan ke bilik kiri.',
  },
];

export const LARGE_CIRCULATION_STEPS: CirculationStep[] = [
  {
    step: 1,
    structure: 'Bilik Kiri',
    bloodType: 'oxygenated',
    bloodLabel: 'Darah Kaya O₂',
    description: 'Bilik kiri dengan dinding otot tertebal memompa darah bertekanan tinggi ke aorta.',
  },
  {
    step: 2,
    structure: 'Aorta & Arteri Tubuh',
    bloodType: 'oxygenated',
    bloodLabel: 'Darah Kaya O₂',
    description: 'Aorta menyebarkan darah kaya O₂ dan sari makanan ke otak, organ dalam, serta anggota gerak.',
  },
  {
    step: 3,
    structure: 'Kapiler Jaringan Tubuh',
    bloodType: 'deoxygenated',
    bloodLabel: 'Pertukaran O₂ → CO₂',
    description: 'Sel-sel tubuh menyerap O₂ dan glukosa untuk respirasi sel, lalu melepaskan sisa CO₂ ke darah.',
  },
  {
    step: 4,
    structure: 'Vena Kava Superior & Inferior',
    bloodType: 'deoxygenated',
    bloodLabel: 'Darah Kaya CO₂',
    description: 'Mengumpulkan darah kaya CO₂ dari tubuh bagian atas dan bawah kembali ke jantung.',
  },
  {
    step: 5,
    structure: 'Serambi Kanan',
    bloodType: 'deoxygenated',
    bloodLabel: 'Darah Kaya CO₂',
    description: 'Menampung darah dari vena kava untuk dialirkan ke bilik kanan dan mengulang siklus.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'Urutan jalur peredaran darah kecil (pulmonalis) yang benar pada manusia adalah...',
    options: [
      'Bilik kiri → Aorta → Seluruh tubuh → Vena kava → Serambi kanan',
      'Bilik kanan → Arteri pulmonalis → Paru-paru → Vena pulmonalis → Serambi kiri',
      'Serambi kanan → Vena pulmonalis → Paru-paru → Arteri pulmonalis → Bilik kiri',
      'Bilik kanan → Vena kava → Paru-paru → Aorta → Serambi kiri',
    ],
    correctIndex: 1,
    explanation:
      'Peredaran darah kecil dimulai saat Bilik Kanan memompa darah kaya CO₂ melalui Arteri Pulmonalis ke Paru-paru, lalu darah kaya O₂ kembali lewat Vena Pulmonalis ke Serambi Kiri.',
    relatedHotspotId: 'arteri-pulmonalis',
  },
  {
    id: 2,
    question:
      'Pembuluh darah yang berfungsi mengalirkan darah kaya oksigen dari paru-paru masuk kembali ke serambi kiri jantung adalah...',
    options: ['Vena kava superior', 'Arteri pulmonalis', 'Vena pulmonalis', 'Aorta'],
    correctIndex: 2,
    explanation:
      'Vena pulmonalis adalah satu-satunya pembuluh balik (vena) pada orang dewasa yang mengangkut darah kaya oksigen dari paru-paru menuju Serambi Kiri.',
    relatedHotspotId: 'vena-pulmonalis',
  },
  {
    id: 3,
    question:
      'Mengapa dinding otot pada ruang Bilik Kiri (Ventrikel Sinister) jauh lebih tebal dibandingkan Bilik Kanan?',
    options: [
      'Karena bilik kiri menampung volume darah dua kali lebih banyak dari bilik kanan',
      'Karena bilik kiri harus memompa darah bertekanan tinggi ke seluruh tubuh melalui aorta',
      'Karena bilik kiri langsung menerima darah dari vena kava yang bertekanan tinggi',
      'Karena bilik kiri bertugas melakukan pertukaran gas O₂ dan CO₂ secara langsung',
    ],
    correctIndex: 1,
    explanation:
      'Bilik Kiri memompa darah ke seluruh sistemik tubuh (dari kepala hingga kaki), sehingga membutuhkan kontraksi otot yang sangat kuat dan dinding miokardium paling tebal.',
    relatedHotspotId: 'bilik-kiri',
  },
  {
    id: 4,
    question:
      'Ruang jantung yang pertama kali menerima darah kaya karbon dioksida (CO₂) dari seluruh tubuh melalui vena kava adalah...',
    options: ['Serambi kanan', 'Serambi kiri', 'Bilik kanan', 'Bilik kiri'],
    correctIndex: 0,
    explanation:
      'Vena Kava Superior dan Vena Kava Inferior bermuara langsung ke Serambi Kanan (Atrium Dekster) untuk menampung darah kaya CO₂ dari seluruh tubuh.',
    relatedHotspotId: 'serambi-kanan',
  },
  {
    id: 5,
    question:
      'Pembuluh arteri terbesar yang keluar dari bilik kiri jantung dan melengkung ke atas untuk mengedarkan darah kaya O₂ ke seluruh tubuh adalah...',
    options: ['Arteri koronaria', 'Vena kava inferior', 'Arteri pulmonalis', 'Aorta'],
    correctIndex: 3,
    explanation:
      'Aorta adalah arteri terbesar yang menerima darah langsung dari Bilik Kiri melewati katup semilunaris aorta untuk diedarkan ke seluruh organ tubuh.',
    relatedHotspotId: 'aorta',
  },
];
