import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_CODE,
  DEFAULT_LOGS,
  DEFAULT_SVG_CODE,
  FREE_MAX_DURATION,
  dimensions,
} from './lib/data.js';

const STORE_KEY = 'motion-studio-clone:v1';

const DEFAULT_CONFIG = {
  ratio: '16:9',
  resolution: '1080p',
  fps: 30,
  duration: 15,
  bitrate: 25,
  grain: 3,
  minimalSize: false,
  zoom: 1,
  format: 'mp4',
  alpha: 'alpha',
  grid: null,
  coverTime: 7.5,
  previewOptimal: true,
};

const StudioContext = createContext(null);

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function StudioProvider({ children }) {
  const saved = useRef(loadPersisted()).current;

  const [config, setConfigState] = useState({ ...DEFAULT_CONFIG, ...(saved?.config || {}) });
  const [code, setCode] = useState(saved?.code || DEFAULT_CODE);
  const [svgCode, setSvgCode] = useState(saved?.svgCode || DEFAULT_SVG_CODE);
  const [license, setLicense] = useState(saved?.license ?? null);
  const [mode, setMode] = useState('canvas');
  const [editorTab, setEditorTab] = useState('canvas');
  const [terminalOpen, setTerminalOpen] = useState(() => (typeof window === 'undefined' ? true : window.innerWidth >= 1024));
  const [sidebarTab, setSidebarTab] = useState('config');
  const [modal, setModal] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [logs, setLogs] = useState(DEFAULT_LOGS);
  const [assets, setAssets] = useState([]);
  const [playing, setPlaying] = useState(true);
  const [playhead, setPlayhead] = useState(0);
  const [rendering, setRendering] = useState(false);
  const [lastRender, setLastRender] = useState(null);
  const [promoSeen, setPromoSeenState] = useState(() => {
    try {
      return localStorage.getItem('motion-studio-clone:promo-seen') === '1';
    } catch {
      return false;
    }
  });

  const setPromoSeen = useCallback(() => {
    setPromoSeenState(true);
    try {
      localStorage.setItem('motion-studio-clone:promo-seen', '1');
    } catch {
      /* ignore */
    }
  }, []);


  const toastId = useRef(1);
  const toastTimers = useRef(new Map());

  const dismissToast = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    const timer = toastTimers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimers.current.delete(id);
    }
  }, []);

  const pushToast = useCallback(
    ({ title, message, tone = 'info' }) => {
      const id = toastId.current++;
      setToasts((list) => [...list.slice(-3), { id, title, message, tone }]);
      const timer = setTimeout(() => dismissToast(id), 4600);
      toastTimers.current.set(id, timer);
      return id;
    },
    [dismissToast],
  );

  const addLog = useCallback((message, kind = 'info') => {
    const now = new Date();
    const time = now.toLocaleTimeString('id-ID', { hour12: false });
    setLogs((list) => [...list.slice(-199), { time, message, kind }]);
  }, []);

  const setConfig = useCallback((patch) => {
    setConfigState((c) => ({ ...c, ...patch }));
  }, []);

  const premium = useMemo(() => {
    if (!license) return false;
    if (!license.expiresAt) return true;
    return new Date(license.expiresAt).getTime() > Date.now();
  }, [license]);

  const dims = useMemo(() => dimensions(config.ratio, config.resolution), [config.ratio, config.resolution]);

  const limits = useMemo(
    () => ({
      maxDuration: premium ? 60 : FREE_MAX_DURATION,
      canAlphaMov: premium,
      canAssets: premium,
      canBulk: premium,
      canSvg: premium,
      can4k: premium,
    }),
    [premium],
  );

  /** Enforce free-tier limits whenever config or entitlements change. */
  const patchConfigGuarded = useCallback(
    (patch) => {
      const next = { ...config, ...patch };
      if (!premium) {
        if (next.duration > FREE_MAX_DURATION) next.duration = FREE_MAX_DURATION;
        if (next.resolution === '4K') next.resolution = '2K';
        if (next.format === 'mov') {
          next.format = 'mp4';
          pushToast({
            title: 'FORMAT MOV AKTIF 🔒',
            message: 'Format MOV memerlukan Premium Access!',
            tone: 'premium',
          });
        }
      }
      setConfigState(next);
    },
    [config, premium, pushToast],
  );

  const activateLicense = useCallback(
    (rawCode) => {
      const value = String(rawCode || '').trim();
      if (value.length < 6) {
        return { ok: false, message: 'Kode lisensi tidak valid atau terlalu pendek.' };
      }
      const plan = /LIFE|PRO/i.test(value) ? 'lifetime' : /14/i.test(value) ? '14d' : '30d';
      const days = plan === '14d' ? 14 : plan === '30d' ? 30 : null;
      const next = {
        code: value,
        plan,
        activatedAt: new Date().toISOString(),
        expiresAt: days ? new Date(Date.now() + days * 86400000).toISOString() : null,
      };
      setLicense(next);
      addLog(`🔑 Lisensi diaktifkan (${plan.toUpperCase()}). Semua fitur premium terbuka.`, 'success');
      pushToast({
        title: 'LISENSI BERHASIL AKTIF! 🔑',
        message:
          plan === 'lifetime'
            ? 'Akses seumur hidup aktif. Semua fitur studio telah terbuka.'
            : `Akses ${days} hari aktif hingga ${new Date(next.expiresAt).toLocaleDateString('id-ID')}.`,
        tone: 'success',
      });
      return { ok: true, plan };
    },
    [addLog, pushToast],
  );

  const clearLicense = useCallback(() => {
    setLicense(null);
    setConfigState((c) => ({
      ...c,
      duration: Math.min(c.duration, FREE_MAX_DURATION),
      resolution: c.resolution === '4K' ? '2K' : c.resolution,
      format: c.format === 'mov' ? 'mp4' : c.format,
    }));
    addLog('🗑️ Kode lisensi dihapus dari browser. Kembali ke Free Access.', 'warn');
    pushToast({ title: 'LISENSI DIHAPUS', message: 'Studio kembali ke mode Free Access.', tone: 'warn' });
  }, [addLog, pushToast]);

  useEffect(() => {
    const payload = { config, code, svgCode, license };
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(payload));
    } catch {
      /* storage may be full or blocked */
    }
  }, [config, code, svgCode, license]);

  const value = {
    config,
    setConfig: patchConfigGuarded,
    rawSetConfig: setConfig,
    code,
    setCode,
    svgCode,
    setSvgCode,
    license,
    premium,
    limits,
    dims,
    mode,
    setMode,
    editorTab,
    setEditorTab,
    terminalOpen,
    setTerminalOpen,
    sidebarTab,
    setSidebarTab,
    modal,
    openModal: setModal,
    closeModal: () => setModal(null),
    toasts,
    pushToast,
    dismissToast,
    logs,
    addLog,
    assets,
    setAssets,
    playing,
    setPlaying,
    playhead,
    setPlayhead,
    rendering,
    setRendering,
    lastRender,
    setLastRender,
    promoSeen,
    setPromoSeen,
    activateLicense,
    clearLicense,
  };

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
