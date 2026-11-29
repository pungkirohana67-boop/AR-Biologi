import '@google/model-viewer';
import {
  BookOpen,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  FolderOpen,
  Hand,
  Info,
  Move,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Smartphone,
  Wind,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HEART_HOTSPOTS, type HeartHotspot } from '../data/heartData';
import type { ModelViewerElement } from '../types/model-viewer';
import AnatomyInfoPanel from './AnatomyInfoPanel';
import heroBioheartPoster from '../assets/images/hero_bioheart_anatomy_1795964408359.jpg';

interface HeartViewerSectionProps {
  selectedHotspotId: string;
  onSelectHotspot: (id: string) => void;
}

const DEFAULT_MODEL_SRC = `${import.meta.env.BASE_URL}model_biologi.glb`;
const DEFAULT_CAMERA_ORBIT = '0deg 82deg 78%';
const DEFAULT_CAMERA_TARGET = '-0.01m 0.13m 0.03m';
const DEFAULT_FOV = '32deg';

export default function HeartViewerSection({
  selectedHotspotId,
  onSelectHotspot,
}: HeartViewerSectionProps) {
  const modelViewerRef = useRef<ModelViewerElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const gestureLayerRef = useRef<HTMLDivElement | null>(null);

  const [modelSrc, setModelSrc] = useState<string>(DEFAULT_MODEL_SRC);
  const [modelLabel, setModelLabel] = useState<string>('model_biologi.glb');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [modelStatus, setModelStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [useSurfaceHotspots, setUseSurfaceHotspots] = useState<boolean>(false);
  const [canNativeAR, setCanNativeAR] = useState<boolean>(false);
  const [isPresentingAR, setIsPresentingAR] = useState<boolean>(false);

  // AR help modal, live camera AR preview, & Informasi Anatomi Jantung panel state
  const [arModalOpen, setArModalOpen] = useState<boolean>(false);
  const [anatomyPanelOpen, setAnatomyPanelOpen] = useState<boolean>(false);
  const [returnedFromAR, setReturnedFromAR] = useState<boolean>(false);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [cameraBackdropActive, setCameraBackdropActive] = useState<boolean>(false);
  const [cameraArMode, setCameraArMode] = useState<'move' | 'rotate'>('move');
  const [arOffset, setArOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [arScale, setArScale] = useState<number>(1);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const wasPresentingARRef = useRef<boolean>(false);
  const arLaunchPendingRef = useRef<boolean>(false);

  // Multi-touch gesture tracking refs for Camera AR Preview (1-finger drag, 2-finger pinch + twist rotate)
  const activeTouchesRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const gestureStartRef = useRef<{
    x: number;
    y: number;
    offsetX: number;
    offsetY: number;
    pinchDist: number;
    pinchAngle: number;
    startScale: number;
    startAzimuthDeg: number;
    startPolarDeg: number;
    startRadiusStr: string;
    pointerId: number | null;
  }>({
    x: 0,
    y: 0,
    offsetX: 0,
    offsetY: 0,
    pinchDist: 0,
    pinchAngle: 0,
    startScale: 1,
    startAzimuthDeg: 0,
    startPolarDeg: 82,
    startRadiusStr: '78%',
    pointerId: null,
  });

  const activeIndex = Math.max(
    0,
    HEART_HOTSPOTS.findIndex((h) => h.id === selectedHotspotId)
  );
  const activeHotspot: HeartHotspot = HEART_HOTSPOTS[activeIndex] ?? HEART_HOTSPOTS[0];

  // Inspect loaded glTF/GLB mesh 0 primitive 0 vertex count so snippet data-surface
  // activates automatically for the user's exported Model Viewer GLB/GLTF while
  // falling back to data-position/data-normal for the built-in procedural model.
  useEffect(() => {
    let cancelled = false;

    async function inspectModelGeometry() {
      try {
        const res = await fetch(modelSrc);
        if (!res.ok) return;
        const buf = await res.arrayBuffer();
        if (cancelled) return;

        let gltfJson: {
          meshes?: Array<{ primitives?: Array<{ attributes?: { POSITION?: number } }> }>;
          accessors?: Array<{ count?: number }>;
        } | null = null;

        const view = new DataView(buf);
        const isGlb = buf.byteLength >= 20 && view.getUint32(0, true) === 0x46546c67;
        if (isGlb) {
          const jsonLen = view.getUint32(12, true);
          const jsonBytes = new Uint8Array(buf, 20, jsonLen);
          gltfJson = JSON.parse(new TextDecoder().decode(jsonBytes));
        } else {
          gltfJson = JSON.parse(new TextDecoder().decode(buf));
        }

        const posAccIndex = gltfJson?.meshes?.[0]?.primitives?.[0]?.attributes?.POSITION;
        const vertexCount =
          typeof posAccIndex === 'number'
            ? (gltfJson?.accessors?.[posAccIndex]?.count ?? 0)
            : 0;

        if (!cancelled) {
          setUseSurfaceHotspots(vertexCount > 16462);
        }
      } catch {
        if (!cancelled) {
          setUseSurfaceHotspots(false);
        }
      }
    }

    void inspectModelGeometry();
    return () => {
      cancelled = true;
    };
  }, [modelSrc]);

  useEffect(() => {
    const el = modelViewerRef.current;
    if (!el) return;

    const handleLoad = () => {
      setModelStatus('ready');
      setLoadProgress(1);
      setCanNativeAR(Boolean(el.canActivateAR));
      el.cameraOrbit = DEFAULT_CAMERA_ORBIT;
      el.cameraTarget = useSurfaceHotspots ? 'auto auto auto' : DEFAULT_CAMERA_TARGET;
      el.fieldOfView = DEFAULT_FOV;
      el.jumpCameraToGoal?.();
    };

    const handleProgress = (event: Event) => {
      const customEvent = event as CustomEvent<{ totalProgress?: number }>;
      if (typeof customEvent.detail?.totalProgress === 'number') {
        setLoadProgress(customEvent.detail.totalProgress);
      }
    };

    const handleError = () => {
      setModelStatus('error');
    };

    const handleArStatus = (event: Event) => {
      const customEvent = event as CustomEvent<{ status?: string }>;
      const status = customEvent.detail?.status;
      const presenting = status === 'session-started' || status === 'object-placed';
      if (presenting) {
        wasPresentingARRef.current = true;
        arLaunchPendingRef.current = false;
        setReturnedFromAR(false);
      } else if (wasPresentingARRef.current && status === 'not-presenting') {
        wasPresentingARRef.current = false;
        setReturnedFromAR(true);
      }
      setIsPresentingAR(presenting);
    };

    el.addEventListener('load', handleLoad);
    el.addEventListener('progress', handleProgress);
    el.addEventListener('error', handleError);
    el.addEventListener('ar-status', handleArStatus);

    return () => {
      el.removeEventListener('load', handleLoad);
      el.removeEventListener('progress', handleProgress);
      el.removeEventListener('error', handleError);
      el.removeEventListener('ar-status', handleArStatus);
    };
  }, [modelSrc, useSurfaceHotspots]);

  // Detect returning from external AR viewers (Scene Viewer on Android / Quick Look on iOS)
  useEffect(() => {
    const handleReturnToTab = () => {
      if (
        arLaunchPendingRef.current &&
        document.visibilityState === 'visible' &&
        !isPresentingAR
      ) {
        arLaunchPendingRef.current = false;
        setReturnedFromAR(true);
      }
    };

    document.addEventListener('visibilitychange', handleReturnToTab);
    window.addEventListener('focus', handleReturnToTab);
    return () => {
      document.removeEventListener('visibilitychange', handleReturnToTab);
      window.removeEventListener('focus', handleReturnToTab);
    };
  }, [isPresentingAR]);

  // Clean up camera stream or object URL on unmount
  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (modelSrc.startsWith('blob:')) {
        URL.revokeObjectURL(modelSrc);
      }
    };
  }, [modelSrc]);

  // Non-passive wheel zoom for desktop Camera AR Preview without passive listener warnings
  useEffect(() => {
    const layer = gestureLayerRef.current;
    if (!layer || !cameraBackdropActive || cameraArMode !== 'move') return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setArScale((prev) => Math.max(0.45, Math.min(2.35, prev - e.deltaY * 0.0012)));
    };

    layer.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      layer.removeEventListener('wheel', onWheel);
    };
  }, [cameraBackdropActive, cameraArMode]);

  const focusHotspot = (hotspot: HeartHotspot) => {
    onSelectHotspot(hotspot.id);
    setAutoRotate(false);
    const el = modelViewerRef.current;
    if (el) {
      el.cameraOrbit = hotspot.cameraOrbit;
      el.cameraTarget = useSurfaceHotspots ? 'auto auto auto' : hotspot.cameraTarget;
    }
  };

  const handleResetView = () => {
    const el = modelViewerRef.current;
    if (el) {
      el.cameraOrbit = DEFAULT_CAMERA_ORBIT;
      el.cameraTarget = useSurfaceHotspots ? 'auto auto auto' : DEFAULT_CAMERA_TARGET;
      el.fieldOfView = DEFAULT_FOV;
    }
    setAutoRotate(true);
  };

  const handleZoom = (delta: number) => {
    const el = modelViewerRef.current;
    if (el && typeof el.zoom === 'function') {
      el.zoom(delta);
    }
  };

  const handleStepHotspot = (direction: -1 | 1) => {
    const nextIdx = (activeIndex + direction + HEART_HOTSPOTS.length) % HEART_HOTSPOTS.length;
    focusHotspot(HEART_HOTSPOTS[nextIdx]);
  };

  const openAnatomyPanel = () => {
    setReturnedFromAR(false);
    setAnatomyPanelOpen(true);
  };

  const handleActivateAR = async () => {
    const el = modelViewerRef.current;
    if (el && el.canActivateAR) {
      arLaunchPendingRef.current = true;
      setReturnedFromAR(false);
      try {
        await el.activateAR();
        return;
      } catch {
        arLaunchPendingRef.current = false;
        setArModalOpen(true);
        return;
      }
    }
    setArModalOpen(true);
  };

  const handleStartCameraPreview = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Browser ini tidak mendukung akses kamera langsung.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      mediaStreamRef.current = stream;
      setCameraBackdropActive(true);
      setCameraArMode('move');
      setArOffset({ x: 0, y: 0 });
      setArScale(1);
      setAutoRotate(false);
      setReturnedFromAR(false);
      setArModalOpen(false);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch {
      setCameraError(
        'Izin kamera ditolak atau kamera tidak ditemukan. Gunakan ponsel Android/iOS untuk mode AR penuh.'
      );
    }
  };

  const handleStopCameraPreview = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setCameraBackdropActive(false);
    setArOffset({ x: 0, y: 0 });
    setArScale(1);
    setAutoRotate(true);
    setReturnedFromAR(true);
  };

  const handleResetArTransform = () => {
    setArOffset({ x: 0, y: 0 });
    setArScale(1);
    const el = modelViewerRef.current;
    if (el) {
      el.cameraOrbit = DEFAULT_CAMERA_ORBIT;
      el.cameraTarget = useSurfaceHotspots ? 'auto auto auto' : DEFAULT_CAMERA_TARGET;
      el.fieldOfView = DEFAULT_FOV;
    }
  };

  const getCurrentOrbitSnapshot = () => {
    const el = modelViewerRef.current;
    if (!el || typeof el.getCameraOrbit !== 'function') {
      return { azimuthDeg: 0, polarDeg: 82, radiusStr: '78%' };
    }
    const orbit = el.getCameraOrbit();
    return {
      azimuthDeg: (orbit.theta * 180) / Math.PI,
      polarDeg: (orbit.phi * 180) / Math.PI,
      radiusStr: `${orbit.radius.toFixed(3)}m`,
    };
  };

  const handleArTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!cameraBackdropActive || cameraArMode !== 'move') return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      activeTouchesRef.current.set(t.identifier, { x: t.clientX, y: t.clientY });
    }
    const pts = Array.from(activeTouchesRef.current.values());
    if (pts.length === 1) {
      gestureStartRef.current = {
        ...gestureStartRef.current,
        x: pts[0].x,
        y: pts[0].y,
        offsetX: arOffset.x,
        offsetY: arOffset.y,
      };
    } else if (pts.length >= 2) {
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      const orbitSnap = getCurrentOrbitSnapshot();
      gestureStartRef.current = {
        ...gestureStartRef.current,
        pinchDist: Math.hypot(dx, dy),
        pinchAngle: Math.atan2(dy, dx),
        startScale: arScale,
        startAzimuthDeg: orbitSnap.azimuthDeg,
        startPolarDeg: orbitSnap.polarDeg,
        startRadiusStr: orbitSnap.radiusStr,
      };
    }
  };

  const handleArTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!cameraBackdropActive || cameraArMode !== 'move') return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (activeTouchesRef.current.has(t.identifier)) {
        activeTouchesRef.current.set(t.identifier, { x: t.clientX, y: t.clientY });
      }
    }
    const pts = Array.from(activeTouchesRef.current.values());
    if (pts.length === 1) {
      const dx = pts[0].x - gestureStartRef.current.x;
      const dy = pts[0].y - gestureStartRef.current.y;
      setArOffset({
        x: Math.max(-240, Math.min(240, gestureStartRef.current.offsetX + dx)),
        y: Math.max(-220, Math.min(220, gestureStartRef.current.offsetY + dy)),
      });
    } else if (pts.length >= 2) {
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      if (gestureStartRef.current.pinchDist > 10) {
        const nextScale =
          gestureStartRef.current.startScale * (dist / gestureStartRef.current.pinchDist);
        setArScale(Math.max(0.45, Math.min(2.35, nextScale)));
      }
      const deltaDeg = ((angle - gestureStartRef.current.pinchAngle) * 180) / Math.PI;
      const el = modelViewerRef.current;
      if (el) {
        const nextAzimuth = gestureStartRef.current.startAzimuthDeg - deltaDeg;
        el.cameraOrbit = `${nextAzimuth.toFixed(1)}deg ${gestureStartRef.current.startPolarDeg.toFixed(1)}deg ${gestureStartRef.current.startRadiusStr}`;
      }
    }
  };

  const handleArTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      activeTouchesRef.current.delete(e.changedTouches[i].identifier);
    }
    const pts = Array.from(activeTouchesRef.current.values());
    if (pts.length === 1) {
      gestureStartRef.current = {
        ...gestureStartRef.current,
        x: pts[0].x,
        y: pts[0].y,
        offsetX: arOffset.x,
        offsetY: arOffset.y,
      };
    }
  };

  const handleArPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cameraBackdropActive || cameraArMode !== 'move' || e.pointerType === 'touch') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    gestureStartRef.current = {
      ...gestureStartRef.current,
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      offsetX: arOffset.x,
      offsetY: arOffset.y,
    };
  };

  const handleArPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      !cameraBackdropActive ||
      cameraArMode !== 'move' ||
      e.pointerType === 'touch' ||
      gestureStartRef.current.pointerId !== e.pointerId
    ) {
      return;
    }
    const dx = e.clientX - gestureStartRef.current.x;
    const dy = e.clientY - gestureStartRef.current.y;
    setArOffset({
      x: Math.max(-240, Math.min(240, gestureStartRef.current.offsetX + dx)),
      y: Math.max(-220, Math.min(220, gestureStartRef.current.offsetY + dy)),
    });
  };

  const handleArPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (gestureStartRef.current.pointerId === e.pointerId) {
      gestureStartRef.current.pointerId = null;
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (modelSrc.startsWith('blob:')) {
      URL.revokeObjectURL(modelSrc);
    }
    const url = URL.createObjectURL(file);
    setModelStatus('loading');
    setModelSrc(url);
    setModelLabel(file.name);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  return (
    <section id="eksplorasi-3d" className="border-b border-slate-200 bg-slate-50 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              01. Eksplorasi Anatomi 3D &amp; Augmented Reality
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Model 3D Jantung Manusia Interaktif
            </h2>
          </div>

          {/* AR Action, Anatomy Info Panel & Local GLB Loader */}
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".glb,.gltf"
              onChange={handleFileUpload}
              className="hidden"
              aria-label="Unggah file model GLB"
            />
            <button
              type="button"
              onClick={openAnatomyPanel}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-rose-600" aria-hidden="true" />
              <span>Informasi Anatomi Jantung</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FolderOpen className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Muat GLB Lain</span>
            </button>

            <button
              type="button"
              onClick={handleActivateAR}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>Aktifkan Mode AR (Ponsel)</span>
            </button>
          </div>
        </div>

        {/* Two-Zone Sandbox Layout: Left 3D Stage (lg:col-span-8) + Right Anatomy Deck (lg:col-span-4) */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Zone: Interactive 3D <model-viewer> Stage */}
          <div className="lg:col-span-8">
            <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
              {/* Stage Top Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <span className="font-mono-tabular font-semibold text-slate-800">
                    {modelLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {modelStatus === 'loading' && 'Memuat model 3D...'}
                    {modelStatus === 'ready' && 'Siap diputar & diperbesar'}
                    {modelStatus === 'error' && 'Gagal memuat model'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={openAnatomyPanel}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Info Anatomi</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAutoRotate((prev) => !prev)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {autoRotate ? (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Jeda Putar</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Putar Otomatis</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowHotspots((prev) => !prev)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {showHotspots ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sembunyikan Hotspot</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tampilkan Hotspot</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleZoom(3)}
                    aria-label="Perbesar model 3D"
                    title="Perbesar"
                    className="inline-flex min-h-[36px] items-center justify-center rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleZoom(-3)}
                    aria-label="Perkecil model 3D"
                    title="Perkecil"
                    className="inline-flex min-h-[36px] items-center justify-center rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleResetView}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Kamera</span>
                  </button>
                </div>
              </div>

              {/* Prompt bar shown right after returning from AR mode for 1-tap panel access */}
              {returnedFromAR && !isPresentingAR && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-200 bg-rose-50 px-4 py-2.5">
                  <p className="text-xs font-medium text-slate-800">
                    Kembali dari mode AR. Ingin mempelajari fungsi ke-8 bagian jantung?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={openAnatomyPanel}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Buka Informasi Anatomi Jantung</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReturnedFromAR(false)}
                      aria-label="Tutup pemberitahuan kembali dari AR"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-rose-100 hover:text-slate-900 cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* 3D Viewport Area */}
              <div className="relative h-[500px] w-full overflow-hidden bg-gradient-to-b from-slate-100 via-slate-50 to-white sm:h-[600px] lg:h-[660px]">
                {cameraBackdropActive && (
                  <video
                    ref={videoRef}
                    muted
                    playsInline
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}

                {cameraBackdropActive && (
                  <>
                    <div className="absolute left-3 right-3 top-3 z-30 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-900/85 p-1 text-xs font-medium text-white backdrop-blur-sm">
                        <button
                          type="button"
                          onClick={() => setCameraArMode('move')}
                          className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                            cameraArMode === 'move'
                              ? 'bg-rose-600 text-white'
                              : 'text-slate-200 hover:bg-white/10'
                          }`}
                        >
                          <Move className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Geser Posisi (1 Jari)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCameraArMode('rotate')}
                          className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                            cameraArMode === 'rotate'
                              ? 'bg-rose-600 text-white'
                              : 'text-slate-200 hover:bg-white/10'
                          }`}
                        >
                          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Putar 3D</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleResetArTransform}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-md px-2.5 py-1 text-xs text-slate-200 hover:bg-white/10 cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reset AR</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={openAnatomyPanel}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-rose-600/95 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-rose-700 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Info Anatomi</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleStopCameraPreview}
                          className="inline-flex min-h-[34px] items-center rounded-lg bg-slate-900/85 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Matikan Kamera
                        </button>
                      </div>
                    </div>

                    <div className="pointer-events-none absolute bottom-4 left-4 z-30 flex items-center gap-2 rounded-lg bg-slate-900/75 px-3 py-1.5 text-[11px] font-medium text-slate-100 backdrop-blur-sm">
                      <Hand className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {cameraArMode === 'move'
                          ? 'Mode Geser · 1 jari: geser posisi · 2 jari: cubit zoom & putar'
                          : 'Mode Putar 3D · 1 jari: putar 360° · 2 jari: zoom · ketuk hotspot'}
                      </span>
                    </div>
                  </>
                )}

                {/* Transform wrapper for live Camera AR positioning & pinch-scaling */}
                <div
                  className="h-full w-full"
                  style={
                    cameraBackdropActive
                      ? {
                          transform: `translate3d(${arOffset.x}px, ${arOffset.y}px, 0) scale(${arScale})`,
                          transformOrigin: 'center center',
                          transition: 'transform 40ms linear',
                        }
                      : undefined
                  }
                >
                  <model-viewer
                    ref={modelViewerRef}
                    src={modelSrc}
                    poster={heroBioheartPoster}
                    alt="Model 3D interaktif anatomi jantung manusia"
                    ar
                    ar-modes="webxr scene-viewer quick-look"
                    ar-scale="auto"
                    ar-placement="floor"
                    xr-environment
                    bounds="tight"
                    tone-mapping="neutral"
                    autoplay
                    camera-controls
                    auto-rotate={
                      autoRotate && !isPresentingAR && !cameraBackdropActive ? true : undefined
                    }
                    rotation-per-second="15deg"
                    camera-orbit={DEFAULT_CAMERA_ORBIT}
                    camera-target={useSurfaceHotspots ? 'auto auto auto' : DEFAULT_CAMERA_TARGET}
                    field-of-view={DEFAULT_FOV}
                    min-camera-orbit="auto auto 30%"
                    max-camera-orbit="auto auto 180%"
                    min-field-of-view="8deg"
                    max-field-of-view="45deg"
                    shadow-intensity="1"
                    shadow-softness="0.85"
                    exposure="1.08"
                    interaction-prompt="auto"
                    touch-action="none"
                  >
                  {/* Progress Bar slot from Model Viewer configuration */}
                  <div
                    className={`progress-bar ${loadProgress >= 1 ? 'hide' : ''}`}
                    slot="progress-bar"
                  >
                    <div
                      className="update-bar"
                      style={{ width: `${Math.round(loadProgress * 100)}%` }}
                    />
                  </div>

                  {/* Native AR slot button (hidden while presenting WebXR so it cannot block AR touches) */}
                  <button
                    slot="ar-button"
                    id="ar-button"
                    type="button"
                    disabled={isPresentingAR}
                    onClick={() => {
                      arLaunchPendingRef.current = true;
                      setReturnedFromAR(false);
                    }}
                    className={`absolute bottom-4 right-4 z-20 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 cursor-pointer ${
                      isPresentingAR ? 'pointer-events-none opacity-0' : ''
                    }`}
                  >
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                    <span>Lihat di Ruang Anda</span>
                  </button>

                  {/* Non-interactive WebXR AR gesture guide inside DOM overlay */}
                  {isPresentingAR && (
                    <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-20 mx-auto max-w-md rounded-lg bg-slate-900/80 px-3.5 py-2 text-center text-[11px] font-medium leading-snug text-white backdrop-blur-sm">
                      Mode AR WebXR · Sentuh alas putih &amp; geser 1 jari untuk pindah · Geser di
                      luar alas untuk putar · Cubit 2 jari untuk perbesar/perkecil
                    </div>
                  )}

                  {/* 8 Interactive Anatomical Hotspots (slot hotspot-4 .. hotspot-11)
                      During WebXR AR, pointer-events are disabled so touches pass cleanly to XR gestures */}
                  {showHotspots &&
                    HEART_HOTSPOTS.map((spot) => {
                      const isActive = spot.id === activeHotspot.id;
                      return (
                        <button
                          key={spot.id}
                          type="button"
                          slot={spot.slotName}
                          data-surface={useSurfaceHotspots ? spot.surface : undefined}
                          data-position={!useSurfaceHotspots ? spot.position : undefined}
                          data-normal={!useSurfaceHotspots ? spot.normal : undefined}
                          data-visibility-attribute="visible"
                          data-active={isActive ? 'true' : 'false'}
                          data-blood={spot.bloodType}
                          disabled={isPresentingAR}
                          tabIndex={isPresentingAR ? -1 : 0}
                          style={isPresentingAR ? { pointerEvents: 'none' } : undefined}
                          onClick={() => {
                            if (!isPresentingAR) {
                              focusHotspot(spot);
                            }
                          }}
                          aria-label={`Pilih bagian ${spot.name}`}
                          className="Hotspot heart-hotspot-anchor"
                        >
                          <span>{spot.number}</span>
                          <span
                            className="HotspotAnnotation heart-hotspot-label"
                            style={isPresentingAR ? { pointerEvents: 'none' } : undefined}
                            data-align={spot.align}
                          >
                            {spot.name}
                          </span>
                        </button>
                      );
                    })}
                </model-viewer>
                </div>

                {/* Transparent gesture capture layer for 1-finger drag & 2-finger pinch/rotate in Camera AR Preview */}
                {cameraBackdropActive && cameraArMode === 'move' && (
                  <div
                    ref={gestureLayerRef}
                    role="application"
                    aria-label="Area gestur AR: geser satu jari untuk memindahkan posisi, cubit dua jari untuk memperbesar, perkecil, atau memutar"
                    onTouchStart={handleArTouchStart}
                    onTouchMove={handleArTouchMove}
                    onTouchEnd={handleArTouchEnd}
                    onTouchCancel={handleArTouchEnd}
                    onPointerDown={handleArPointerDown}
                    onPointerMove={handleArPointerMove}
                    onPointerUp={handleArPointerUp}
                    onPointerCancel={handleArPointerUp}
                    className="absolute inset-0 z-20 cursor-grab active:cursor-grabbing touch-none"
                  />
                )}

                {/* Desktop / non-WebXR fallback so "Lihat di Ruang Anda" remains visible near the 3D heart */}
                {!canNativeAR && modelStatus === 'ready' && (
                  <button
                    type="button"
                    onClick={handleActivateAR}
                    className="absolute bottom-4 right-4 z-20 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 cursor-pointer"
                  >
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                    <span>Lihat di Ruang Anda</span>
                  </button>
                )}

                {/* Error fallback if GLB fails to load */}
                {modelStatus === 'error' && (
                  <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-white/95 p-6 text-center">
                    <Info className="h-8 w-8 text-rose-600" aria-hidden="true" />
                    <p className="mt-3 text-base font-semibold text-slate-900">
                      File model 3D tidak dapat dimuat
                    </p>
                    <p className="mt-1 max-w-md text-sm text-slate-600">
                      Pastikan file <span className="font-mono-tabular">model_biologi.glb</span>{' '}
                      tersedia di folder publik atau muat file GLB lain melalui tombol di atas.
                    </p>
                  </div>
                )}
              </div>

              {/* Subtle Viewport Hint Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-500">
                <span>Geser untuk memutar 360° · Cubit atau gulir untuk memperbesar</span>
                <span>Klik nomor 1–8 pada model untuk fokus</span>
              </div>
            </div>
          </div>

          {/* Right Zone: Hotspot Selector & Detail Card */}
          <div className="lg:col-span-4">
            <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      8 Struktur Utama Jantung
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Pilih salah satu bagian di bawah atau ketuk titik pada model 3D.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAnatomyPanel}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                    <span>Panel Info</span>
                  </button>
                </div>

                {/* 8-Item Quick Selector Grid */}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {HEART_HOTSPOTS.map((spot) => {
                    const isActive = spot.id === activeHotspot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => focusHotspot(spot)}
                        className={`flex min-h-[42px] items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        <span
                          className={`font-mono-tabular inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : spot.bloodType === 'oxygenated'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-sky-100 text-sky-700'
                          }`}
                        >
                          {spot.number}
                        </span>
                        <span className="truncate">{spot.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Hotspot Detail Readout */}
              <div className="mt-6 flex-1 border-t border-slate-200 pt-5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-tabular font-semibold text-slate-700">
                    Bagian {activeHotspot.number} / 8
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeHotspot.category}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      activeHotspot.bloodType === 'oxygenated' ? 'text-rose-700' : 'text-sky-700'
                    }`}
                  >
                    <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                    {activeHotspot.bloodLabel}
                  </span>
                </div>

                <h4 className="mt-2 text-xl font-bold text-slate-900">
                  {activeHotspot.name}
                </h4>
                <p className="text-xs italic text-slate-500">{activeHotspot.latinName}</p>

                <div className="mt-4 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Fungsi Utama</p>
                    <p className="mt-1 text-sm font-medium leading-relaxed text-slate-900">
                      {activeHotspot.functionSummary}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-500">Penjelasan Singkat</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {activeHotspot.shortExplanation}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <p className="text-xs font-semibold text-slate-700">
                      Catatan Penting · {activeHotspot.circulationRole}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {activeHotspot.keyFact}
                    </p>
                  </div>
                </div>
              </div>

              {/* Step Previous / Next Controls */}
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => handleStepHotspot(-1)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStepHotspot(1)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Panduan AR Ponsel & Simulasi Kamera */}
      {arModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ar-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="ar-modal-title" className="text-lg font-bold text-slate-900">
                  Mode Augmented Reality (AR) Ponsel
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {canNativeAR
                    ? 'Perangkat Anda mendukung mode AR asli.'
                    : 'Mode AR berbasis WebXR / Scene Viewer / Quick Look berjalan optimal saat dibuka melalui browser ponsel Android atau iOS.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setArModalOpen(false)}
                aria-label="Tutup panduan AR"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-3 border-t border-slate-200 pt-4 text-sm text-slate-600">
              <p>
                <strong className="text-slate-900">1. Pengguna Android (WebXR / Scene Viewer):</strong>{' '}
                Buka tautan ini di Google Chrome lalu ketuk <em>Lihat di Ruang Anda</em>. Mode
                utama menggunakan <strong>WebXR</strong> (dengan cadangan Google Scene Viewer):
                sentuh alas putih dan geser 1 jari untuk memindahkan posisi, geser di luar alas
                untuk memutar, dan cubit 2 jari untuk memperbesar/perkecil.
              </p>
              <p>
                <strong className="text-slate-900">2. Pengguna iPhone / iPad:</strong> Buka di
                Safari dan ketuk tombol AR untuk menampilkan model melalui Apple AR Quick Look.
              </p>
              <p>
                <strong className="text-slate-900">3. Pratinjau Kamera Browser:</strong> Anda juga
                dapat mengaktifkan kamera browser langsung di halaman ini untuk menggeser,
                mencubit zoom, dan memutar jantung 3D.
              </p>
            </div>

            {cameraError && (
              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                {cameraError}
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Tautan Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Salin Tautan untuk Ponsel</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleStartCameraPreview}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>Coba Pratinjau Kamera</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Panel "Informasi Anatomi Jantung" */}
      <AnatomyInfoPanel
        isOpen={anatomyPanelOpen}
        selectedHotspotId={activeHotspot.id}
        onSelectHotspot={focusHotspot}
        onFocusInModel={focusHotspot}
        onClose={() => setAnatomyPanelOpen(false)}
      />
    </section>
  );
}
