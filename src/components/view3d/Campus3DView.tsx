import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  ArrowLeft,
  Compass,
  ExternalLink,
  Globe2,
  Loader2,
  Maximize2,
  Minimize2,
  MousePointerClick,
  RefreshCw,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';

// Exact AMC Engineering College 360° panorama extracted from the user-supplied Google Maps URL
const AMC_PANO_URL =
  'https://www.google.com/maps/@12.8287112,77.5875289,3a,90y,7h,66.03t/data=!3m8!1e1!3m6!1sAF1QipNpwe7RjE9UpG0ktBm8bo7qQEEGSU-FCFluhao1!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fp%2FAF1QipNpwe7RjE9UpG0ktBm8bo7qQEEGSU-FCFluhao1%3Dw900-h600-k-no-pi23.97209297722246-ya6.9990964106395595-ro0-fo100!7i12000!8i6000';

// Raw UGC PhotoSphere ID from the Google Maps URL and its official Street View API pano ID encoding
const AMC_RAW_PANO_ID = 'AF1QipNpwe7RjE9UpG0ktBm8bo7qQEEGSU-FCFluhao1';
const AMC_STREETVIEW_PANO_ID = 'CAoSLEFGMVFpcE5wd2U3UmpFOVVwRzBrdEJtOGJvN3FRRUVHU1UtRkNGbHVoYW8x';
const AMC_COORDS = { lat: 12.8287112, lng: 77.5875289 };

// URL shows 90y (FOV 90), 7h (heading 7°), 66.03t (tilt from nadir => pitch = 66.03 - 90 = -23.97°)
const INITIAL_POV = {
  heading: 7,
  pitch: -23.97,
};
const INITIAL_JS_ZOOM = 1;
const MIN_JS_ZOOM = 0;
const MAX_JS_ZOOM = 4;

const INITIAL_EMBED_FOV = 90;
const MIN_EMBED_FOV = 25;
const MAX_EMBED_FOV = 100;

// Used ONLY with Maps JavaScript API <APIProvider solutionChannel={...}> (never in Embed API URLs)
const MAPS_JS_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

type ViewerEngine = 'js' | 'embed' | 'fallback';

interface PanoramaHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
}

interface InteractiveJsPanoramaProps {
  retryNonce: number;
  controlRef: React.MutableRefObject<PanoramaHandle | null>;
  onReady: (meta: { description?: string; panoId: string; usedCoordsFallback: boolean }) => void;
  onPovUpdate: (pov: { heading: number; pitch: number; zoom: number }) => void;
  onFallbackToEmbed: (reason: string) => void;
  onFatalError: (reason: string) => void;
}

/**
 * Interactive Street View panorama powered by Google Maps JavaScript API
 * via @vis.gl/react-google-maps's useMapsLibrary('streetView').
 */
const InteractiveJsPanorama: React.FC<InteractiveJsPanoramaProps> = ({
  retryNonce,
  controlRef,
  onReady,
  onPovUpdate,
  onFallbackToEmbed,
  onFatalError,
}) => {
  const streetViewLib = useMapsLibrary('streetView');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const panoramaRef = useRef<google.maps.StreetViewPanorama | null>(null);
  const resolvedPanoRef = useRef<string>(AMC_STREETVIEW_PANO_ID);

  const onReadyRef = useRef(onReady);
  const onPovUpdateRef = useRef(onPovUpdate);
  const onFallbackToEmbedRef = useRef(onFallbackToEmbed);
  const onFatalErrorRef = useRef(onFatalError);

  useEffect(() => {
    onReadyRef.current = onReady;
    onPovUpdateRef.current = onPovUpdate;
    onFallbackToEmbedRef.current = onFallbackToEmbed;
    onFatalErrorRef.current = onFatalError;
  });

  useEffect(() => {
    if (!streetViewLib || !containerRef.current) return;

    let cancelled = false;
    const listeners: google.maps.MapsEventListener[] = [];
    const targetEl = containerRef.current;

    const svService = new streetViewLib.StreetViewService();

    const mountPanorama = (panoId: string, description: string | undefined, usedCoordsFallback: boolean) => {
      if (cancelled || !targetEl) return;

      resolvedPanoRef.current = panoId;

      const pano = new streetViewLib.StreetViewPanorama(targetEl, {
        pano: panoId,
        pov: {
          heading: INITIAL_POV.heading,
          pitch: INITIAL_POV.pitch,
        },
        zoom: INITIAL_JS_ZOOM,
        visible: true,
        addressControl: true,
        panControl: true,
        linksControl: true,
        zoomControl: false,
        fullscreenControl: false,
        enableCloseButton: false,
        motionTracking: false,
        motionTrackingControl: true,
        clickToGo: true,
        scrollwheel: true,
      });

      panoramaRef.current = pano;

      controlRef.current = {
        zoomIn: () => {
          const current = pano.getZoom();
          const next = Math.min(MAX_JS_ZOOM, (typeof current === 'number' ? current : INITIAL_JS_ZOOM) + 0.6);
          pano.setZoom(next);
        },
        zoomOut: () => {
          const current = pano.getZoom();
          const next = Math.max(MIN_JS_ZOOM, (typeof current === 'number' ? current : INITIAL_JS_ZOOM) - 0.6);
          pano.setZoom(next);
        },
        resetView: () => {
          pano.setPano(resolvedPanoRef.current);
          pano.setPov({
            heading: INITIAL_POV.heading,
            pitch: INITIAL_POV.pitch,
          });
          pano.setZoom(INITIAL_JS_ZOOM);
        },
      };

      const emitPov = () => {
        const pov = pano.getPov();
        const zoom = pano.getZoom();
        onPovUpdateRef.current({
          heading: Number.isFinite(pov?.heading) ? ((pov.heading % 360) + 360) % 360 : INITIAL_POV.heading,
          pitch: Number.isFinite(pov?.pitch) ? pov.pitch : INITIAL_POV.pitch,
          zoom: typeof zoom === 'number' && Number.isFinite(zoom) ? zoom : INITIAL_JS_ZOOM,
        });
      };

      listeners.push(pano.addListener('pov_changed', emitPov));
      listeners.push(pano.addListener('zoom_changed', emitPov));
      listeners.push(
        pano.addListener('status_changed', () => {
          const status = pano.getStatus();
          if (status === streetViewLib.StreetViewStatus.OK) {
            onReadyRef.current({
              description,
              panoId,
              usedCoordsFallback,
            });
          }
        })
      );

      // Signal ready once panorama is mounted and verified by StreetViewService
      onReadyRef.current({
        description,
        panoId,
        usedCoordsFallback,
      });
      emitPov();
    };

    const isQuotaError = (err: unknown): boolean => {
      const msg = String(err ?? '').toUpperCase();
      return (
        msg.includes('OVER_QUERY_LIMIT') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('QUOTA')
      );
    };

    const loadPanorama = async () => {
      // Step 1: Try the exact AMC campus panorama ID (encoded UGC pano ID first, then raw ID)
      for (const candidatePano of [AMC_STREETVIEW_PANO_ID, AMC_RAW_PANO_ID]) {
        if (cancelled) return;
        try {
          const exactRes = await svService.getPanorama({ pano: candidatePano });
          const exactPano = exactRes?.data?.location?.pano;
          if (exactPano) {
            mountPanorama(exactPano, exactRes.data.location?.description ?? undefined, false);
            return;
          }
        } catch (err) {
          if (cancelled) return;
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            onFatalErrorRef.current(
              'Google Maps Platform quota limit was reached while loading the 360° Street View panorama.'
            );
            return;
          }
        }
      }

      if (cancelled) return;

      // Step 2: Try nearest Street View panorama at the exact AMC campus coordinates
      try {
        const nearestRes = await svService.getPanorama({
          location: AMC_COORDS,
          radius: 100,
          preference: streetViewLib.StreetViewPreference.NEAREST,
        });
        const nearestPano = nearestRes?.data?.location?.pano;
        if (nearestPano) {
          mountPanorama(nearestPano, nearestRes.data.location?.description ?? undefined, true);
          return;
        }
      } catch (err) {
        if (cancelled) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          onFatalErrorRef.current(
            'Google Maps Platform quota limit was reached while loading the 360° Street View panorama.'
          );
          return;
        }
      }

      if (cancelled) return;

      // Step 3: Fall back to official Google Maps Embed API (streetview mode)
      onFallbackToEmbedRef.current(
        'Loaded via official Google Maps Street View Embed for AMC Engineering College.'
      );
    };

    loadPanorama();

    return () => {
      cancelled = true;
      controlRef.current = null;
      listeners.forEach((listener) => listener.remove());
      if (panoramaRef.current) {
        panoramaRef.current.setVisible(false);
        panoramaRef.current = null;
      }
      if (targetEl) {
        targetEl.innerHTML = '';
      }
    };
  }, [streetViewLib, retryNonce, controlRef]);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 360-degree Google Street View of AMC Engineering College"
      className="h-full w-full"
    />
  );
};

export const Campus3DView: React.FC = () => {
  const { setActiveSection, campusInfo, showToast } = useCampus();
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();

  const viewerCardRef = useRef<HTMLDivElement | null>(null);
  const jsControlRef = useRef<PanoramaHandle | null>(null);

  const [engine, setEngine] = useState<ViewerEngine>(apiKey ? 'js' : 'fallback');
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(apiKey));
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);
  const [embedFov, setEmbedFov] = useState(INITIAL_EMBED_FOV);
  const [embedResetNonce, setEmbedResetNonce] = useState(0);
  const [embedUseCoordsOnly, setEmbedUseCoordsOnly] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    apiKey
      ? null
      : 'Google Maps API key is not configured. Set VITE_GOOGLE_MAPS_API_KEY with Maps JavaScript API and Maps Embed API enabled.'
  );
  const [livePov, setLivePov] = useState({
    heading: INITIAL_POV.heading,
    pitch: INITIAL_POV.pitch,
    zoom: INITIAL_JS_ZOOM,
  });

  // Listen to global Maps JS auth/quota events: fall back to Maps Embed API (unlimited free tier)
  // if currently on Maps JS engine, otherwise display graceful fallback UI.
  useEffect(() => {
    const handleQuotaOrAuth = () => {
      setEngine((currentEngine) => {
        if (currentEngine === 'js' && apiKey) {
          setIsLoading(true);
          setErrorMessage(null);
          setStatusMessage('Loaded via official Google Maps Street View Embed.');
          return 'embed';
        }
        setIsLoading(false);
        setErrorMessage(
          'Unable to load the embedded Google Street View panorama due to an API authorization or quota limit. Ensure Maps Embed API is enabled for your API key, or open the panorama directly in Google Maps.'
        );
        return 'fallback';
      });
    };

    window.addEventListener('gmp-quota-exceeded', handleQuotaOrAuth);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaOrAuth);
    };
  }, [apiKey]);

  // Sync native browser Fullscreen API state
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
    };
  }, []);

  // Guard against indefinite loading if Maps JS API or embed iframe stalls
  useEffect(() => {
    if (!isLoading || engine === 'fallback') return;
    const timeoutMs = engine === 'js' ? 10000 : 12000;
    const timer = window.setTimeout(() => {
      if (engine === 'js' && apiKey) {
        setEngine('embed');
        setIsLoading(true);
        setStatusMessage('Loaded via official Google Maps Street View Embed.');
      } else {
        setIsLoading(false);
        setEngine('fallback');
        setErrorMessage(
          'Google Street View timed out while loading. Verify that Maps Embed API is enabled for your API key, or open the panorama directly in Google Maps.'
        );
      }
    }, timeoutMs);
    return () => window.clearTimeout(timer);
  }, [isLoading, engine, apiKey]);

  // Build official Maps Embed API Street View URL using ONLY supported parameters
  // (key, pano, location, heading, pitch, fov, language, region). Never include solution_id.
  const embedSrc = useMemo(() => {
    if (!apiKey) return '';
    const params = new URLSearchParams({
      key: apiKey,
      location: `${AMC_COORDS.lat},${AMC_COORDS.lng}`,
      heading: String(INITIAL_POV.heading),
      pitch: String(Math.round(INITIAL_POV.pitch)),
      fov: String(embedFov),
      language: 'en',
      region: 'IN',
    });
    if (!embedUseCoordsOnly) {
      params.set('pano', AMC_STREETVIEW_PANO_ID);
    }
    return `https://www.google.com/maps/embed/v1/streetview?${params.toString()}`;
  }, [apiKey, embedFov, embedUseCoordsOnly]);

  const handleJsReady = useCallback(
    (meta: { description?: string; panoId: string; usedCoordsFallback: boolean }) => {
      setIsLoading(false);
      setErrorMessage(null);
      if (meta.usedCoordsFallback) {
        setStatusMessage('Showing nearest campus Street View panorama for the supplied coordinates.');
      } else {
        setStatusMessage(meta.description ? `Viewing: ${meta.description}` : null);
      }
    },
    []
  );

  const handleFallbackToEmbed = useCallback((reason: string) => {
    setEngine('embed');
    setIsLoading(true);
    setErrorMessage(null);
    setStatusMessage(reason);
  }, []);

  const handleFatalError = useCallback((reason: string) => {
    setEngine('fallback');
    setIsLoading(false);
    setErrorMessage(reason);
  }, []);

  const handleApiProviderError = useCallback(() => {
    // If Maps JS API fails to initialize, gracefully fall back to Maps Embed API streetview iframe
    if (apiKey) {
      setEngine('embed');
      setIsLoading(true);
      setErrorMessage(null);
      setStatusMessage('Loaded via official Google Maps Street View Embed.');
    } else {
      setEngine('fallback');
      setIsLoading(false);
    }
  }, [apiKey]);

  const handleZoomIn = () => {
    if (engine === 'js' && jsControlRef.current) {
      jsControlRef.current.zoomIn();
      return;
    }
    if (engine === 'embed') {
      setIsLoading(true);
      setEmbedFov((prev) => Math.max(MIN_EMBED_FOV, prev - 15));
    }
  };

  const handleZoomOut = () => {
    if (engine === 'js' && jsControlRef.current) {
      jsControlRef.current.zoomOut();
      return;
    }
    if (engine === 'embed') {
      setIsLoading(true);
      setEmbedFov((prev) => Math.min(MAX_EMBED_FOV, prev + 15));
    }
  };

  const handleResetView = () => {
    if (engine === 'js' && jsControlRef.current) {
      jsControlRef.current.resetView();
      showToast('360° view reset to the initial campus angle.', 'info');
      return;
    }
    if (engine === 'embed') {
      setIsLoading(true);
      setEmbedFov(INITIAL_EMBED_FOV);
      setEmbedResetNonce((n) => n + 1);
      showToast('360° view reset to the initial campus angle.', 'info');
    }
  };

  const handleToggleFullscreen = async () => {
    const target = viewerCardRef.current;
    if (!target) return;
    try {
      if (!document.fullscreenElement) {
        if (target.requestFullscreen) {
          await target.requestFullscreen();
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      showToast('Fullscreen mode is not available in this browser view.', 'info');
    }
  };

  const handleRetry = () => {
    if (!apiKey) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setEmbedUseCoordsOnly(false);
    setEmbedFov(INITIAL_EMBED_FOV);
    setEngine('js');
    setIsLoading(true);
    setRetryNonce((n) => n + 1);
  };

  const handleToggleEmbedMode = () => {
    if (!apiKey) return;
    const nextCoordsOnly = !embedUseCoordsOnly;
    setErrorMessage(null);
    setEmbedUseCoordsOnly(nextCoordsOnly);
    setEngine('embed');
    setIsLoading(true);
    setEmbedResetNonce((n) => n + 1);
    setStatusMessage(
      nextCoordsOnly
        ? 'Using supplied campus coordinates (12.82871° N, 77.58753° E).'
        : 'Using exact AMC Engineering College 360° panorama.'
    );
  };

  const canZoomIn =
    engine === 'js'
      ? livePov.zoom < MAX_JS_ZOOM - 0.05
      : engine === 'embed'
        ? embedFov > MIN_EMBED_FOV
        : false;

  const canZoomOut =
    engine === 'js'
      ? livePov.zoom > MIN_JS_ZOOM + 0.05
      : engine === 'embed'
        ? embedFov < MAX_EMBED_FOV
        : false;

  const controlsDisabled = engine === 'fallback';

  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6">
      {/* Page Header */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172554] dark:text-[#F1F5F9]">
            Explore AMC Campus in 360°
          </h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
            Experience AMC Engineering College through an interactive 360° campus view.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveSection('map');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] px-4 py-2 text-xs sm:text-sm font-semibold text-[#172554] dark:text-[#F1F5F9] hover:border-blue-500 dark:hover:border-[#38BDF8]/60 hover:bg-slate-100 dark:hover:bg-[#24364D] transition-all duration-200 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 text-blue-700 dark:text-[#38BDF8]" />
            <span>Back to Campus Map</span>
          </button>
        </div>
      </div>

      {/* Main 360° Panorama Card */}
      <div
        ref={viewerCardRef}
        className={`flex flex-col overflow-hidden rounded-2xl border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] shadow-sm dark:shadow-2xl dark:shadow-black/35 transition-colors ${
          isFullscreen ? 'rounded-none border-0 h-screen w-screen bg-white dark:bg-[#101C2C]' : ''
        }`}
      >
        {/* Compact Viewer Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-[#304158] bg-slate-50 dark:bg-[#152436] px-4 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 dark:bg-[#38BDF8]/15 text-blue-700 dark:text-[#38BDF8] border border-blue-200 dark:border-[#38BDF8]/25">
              <Globe2 className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-[#F1F5F9] truncate">
                  {campusInfo.collegeName} — 360° Panorama
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                {statusMessage || 'Interactive Google Street View · Drag or touch to look around'}
              </p>
            </div>
          </div>

          {/* Clean Unobtrusive Toolbar Controls */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Zoom Controls */}
            <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] overflow-hidden">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={controlsDisabled || !canZoomOut}
                aria-label="Zoom out"
                title="Zoom out"
                className="flex h-8 w-8 items-center justify-center text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#2E435E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="h-4 w-px bg-slate-300 dark:bg-[#304158]" />
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={controlsDisabled || !canZoomIn}
                aria-label="Zoom in"
                title="Zoom in"
                className="flex h-8 w-8 items-center justify-center text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#2E435E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Reset View */}
            <button
              type="button"
              onClick={handleResetView}
              disabled={controlsDisabled}
              title="Reset camera angle and zoom"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-2.5 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:border-blue-500 dark:hover:border-[#38BDF8]/60 hover:bg-slate-100 dark:hover:bg-[#2E435E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
              <span className="hidden sm:inline">Reset View</span>
            </button>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={handleToggleFullscreen}
              title={isFullscreen ? 'Exit fullscreen' : 'View in fullscreen'}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-2.5 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:border-blue-500 dark:hover:border-[#38BDF8]/60 hover:bg-slate-100 dark:hover:bg-[#2E435E] transition-colors cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              </span>
            </button>

            {/* Open in Google Maps */}
            <a
              href={AMC_PANO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-3 text-xs font-semibold text-white dark:text-[#0B1522] transition-colors whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open in Google Maps</span>
            </a>
          </div>
        </div>

        {/* Interactive Panorama Viewport (Explicit CSS height required to prevent 0x0 collapse) */}
        <div
          className={`relative w-full bg-slate-100 dark:bg-[#0D1724] ${
            isFullscreen ? 'flex-1 min-h-0' : 'h-[500px] sm:h-[580px] lg:h-[650px]'
          }`}
        >
          {/* Engine 1: Interactive Maps JavaScript API StreetViewPanorama */}
          {engine === 'js' && apiKey && (
            <APIProvider
              apiKey={apiKey}
              libraries={['streetView']}
              language="en"
              region="IN"
              solutionChannel={MAPS_JS_ATTRIBUTION_ID}
              onError={handleApiProviderError}
            >
              <InteractiveJsPanorama
                retryNonce={retryNonce}
                controlRef={jsControlRef}
                onReady={handleJsReady}
                onPovUpdate={setLivePov}
                onFallbackToEmbed={handleFallbackToEmbed}
                onFatalError={handleFatalError}
              />
            </APIProvider>
          )}

          {/* Engine 2: Official Google Maps Embed API (streetview mode) */}
          {engine === 'embed' && apiKey && embedSrc && (
            <iframe
              key={`${embedResetNonce}-${embedUseCoordsOnly ? 'coords' : 'pano'}`}
              title="AMC Engineering College Interactive 360-Degree Street View"
              src={embedSrc}
              width="100%"
              height="100%"
              allowFullScreen
              loading="eager"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => setIsLoading(false)}
              onError={() =>
                handleFatalError(
                  'Unable to load the Google Maps Street View embed. Check that the Maps Embed API is enabled on your Google Cloud project.'
                )
              }
              className="h-full w-full border-0"
            />
          )}

          {/* Graceful Fallback UI when panorama cannot be embedded */}
          {engine === 'fallback' && (
            <div className="flex h-full w-full items-center justify-center p-6 bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/70 dark:from-[#101C2C] dark:via-[#152436] dark:to-[#1B2B40]">
              <div className="max-w-lg w-full rounded-2xl border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40]/90 p-6 sm:p-8 text-center shadow-xl dark:shadow-2xl">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-[#38BDF8]/15 border border-blue-200 dark:border-[#38BDF8]/30 text-blue-700 dark:text-[#38BDF8]">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#172554] dark:text-[#F1F5F9]">
                  360° Panorama Temporarily Unavailable
                </h2>
                <p className="mt-2 text-sm text-[#334155] dark:text-slate-300 leading-relaxed">
                  {errorMessage ||
                    'The interactive Google Street View panorama could not be loaded inside the page right now.'}
                </p>
                <p className="mt-3 text-xs text-[#64748B] dark:text-slate-400">
                  Required Google Maps Platform APIs:{' '}
                  <span className="font-semibold text-[#1E293B] dark:text-slate-200">Maps JavaScript API</span> and{' '}
                  <span className="font-semibold text-[#1E293B] dark:text-slate-200">Maps Embed API</span>.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={AMC_PANO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-4 py-2.5 text-sm font-semibold text-white dark:text-[#0B1522] transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Open in Google Maps</span>
                  </a>
                  {apiKey && (
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] hover:bg-slate-100 dark:hover:bg-[#2E435E] px-4 py-2.5 text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9] transition-colors cursor-pointer"
                    >
                      <RefreshCw className="h-4 w-4 text-blue-700 dark:text-[#38BDF8]" />
                      <span>Retry Viewer</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Modern Loading Overlay */}
          {isLoading && engine !== 'fallback' && (
            <div
              role="status"
              aria-live="polite"
              className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-100/92 dark:bg-[#101C2C]/92 backdrop-blur-xs transition-opacity"
            >
              <div className="relative flex flex-col items-center gap-3 rounded-2xl border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40]/95 px-7 py-6 shadow-2xl max-w-xs w-[88%]">
                <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-[#38BDF8]/15 border border-blue-200 dark:border-[#38BDF8]/30 flex items-center justify-center text-blue-700 dark:text-[#38BDF8]">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
                <p className="text-sm font-semibold text-[#172554] dark:text-[#F1F5F9]">
                  Loading 360° Campus View...
                </p>
                <p className="text-xs text-[#475569] dark:text-slate-400 text-center">
                  Initializing interactive Google Street View panorama for AMC Engineering College
                </p>
                <div className="mt-1 h-1.5 w-full rounded-full overflow-hidden skeleton-shimmer" />
              </div>
            </div>
          )}
        </div>

        {/* Subtle Bottom Interaction & Coordinates Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-[#304158] bg-slate-50 dark:bg-[#152436] px-4 py-2.5 text-xs text-[#475569] dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MousePointerClick className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
              <span>Drag to rotate 360° · Scroll or pinch to zoom</span>
            </span>
            {engine === 'js' && (
              <span className="hidden md:inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[#64748B] dark:text-slate-400">
                <Compass className="h-3.5 w-3.5 text-indigo-700 dark:text-[#818CF8]" />
                <span>
                  Heading {Math.round(livePov.heading)}° · Pitch {Math.round(livePov.pitch)}°
                </span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {engine === 'embed' && (
              <button
                type="button"
                onClick={handleToggleEmbedMode}
                className="text-[11px] font-semibold text-blue-700 dark:text-[#38BDF8] hover:underline cursor-pointer"
              >
                {embedUseCoordsOnly ? 'Use Exact Panorama' : 'Use Coordinates View'}
              </button>
            )}
            <span className="font-mono text-[11px] font-medium tabular-nums text-[#475569] dark:text-slate-400">
              {AMC_COORDS.lat.toFixed(5)}° N, {AMC_COORDS.lng.toFixed(5)}° E
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
