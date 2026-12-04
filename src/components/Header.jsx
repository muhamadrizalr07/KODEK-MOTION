import {
  ChevronDown,
  CodeXml,
  Crown,
  FolderArchive,
  Layers,
  Lock,
  Sparkles,
  TerminalSquare,
  Video,
  Wand2,
} from 'lucide-react';
import { useStudio } from '../store.jsx';
import { cx, Dropdown, MenuItem } from './ui.jsx';
import { BRAND } from '../lib/brand.js';

const AI_GENERATORS = [
  { name: 'ChatGPT', href: 'https://chatgpt.com', hint: 'OpenAI' },
  { name: 'Claude', href: 'https://claude.ai', hint: 'Anthropic' },
  { name: 'Gemini', href: 'https://gemini.google.com', hint: 'Google' },
  { name: 'DeepSeek', href: 'https://chat.deepseek.com', hint: 'DeepSeek' },
  { name: 'Perplexity', href: 'https://www.perplexity.ai', hint: 'Perplexity' },
  { name: 'Grok', href: 'https://grok.com', hint: 'xAI' },
];

function Tab({ active, onClick, children, title, locked }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={cx(
        'relative flex items-center gap-1.5 h-11 px-1 text-[11.5px] font-medium tracking-[-0.01em] transition-colors whitespace-nowrap shrink-0',
        active ? 'text-ink' : 'text-ink-faint hover:text-ink',
      )}
    >
      {children}
      {locked && <Lock className="w-3 h-3 text-ink-faint" strokeWidth={2} />}
      <span
        className={cx(
          'absolute left-0 right-0 -bottom-px h-[2px] rounded-full transition-colors',
          active ? 'bg-accent' : 'bg-transparent',
        )}
      />
    </button>
  );
}

export default function Header() {
  const {
    mode,
    setMode,
    setConfig,
    editorTab,
    setEditorTab,
    terminalOpen,
    setTerminalOpen,
    openModal,
    premium,
    pushToast,
  } = useStudio();

  const selectMode = (next) => {
    if (next === 'svg' && !premium) {
      pushToast({
        title: 'PREMIUM REQUIRED',
        message: 'Fitur SVG Motion hanya tersedia untuk Lisensi Premium!',
        tone: 'premium',
      });
      return;
    }
    setMode(next);
    setEditorTab(next === 'svg' ? 'svg' : 'canvas');
    if (next === 'svg') {
      setTerminalOpen(true);
      setConfig({ format: 'png' });
    }
  };

  return (
    <header className="shrink-0 bg-paper/85 backdrop-blur-md z-30">
      {/* row 1 — identity + licence */}
      <div className="flex items-center justify-between gap-3 h-14 px-4 sm:px-6 border-b border-line/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="grid place-items-center w-8 h-8 rounded-[10px] bg-ink text-white shrink-0">
            <Video className="w-4 h-4" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-[15px] leading-none font-bold tracking-[-0.025em] whitespace-nowrap">
              KODE<span className="text-accent">K</span>
            </h1>
            <p className="text-[9px] leading-none mt-1 font-mono uppercase tracking-[0.16em] text-ink-faint whitespace-nowrap">
              {BRAND.tagline}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {premium && (
            <span className="hidden sm:inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full border border-line bg-surface text-[9.5px] font-mono uppercase tracking-[0.1em] text-ink-soft">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              Premium
            </span>
          )}
          <button
            type="button"
            onClick={() => openModal({ type: 'license' })}
            title="Buka pembayaran lisensi KODEK (Lynk.id)"
            className="btn btn-ink"
          >
            <Crown className="w-3.5 h-3.5" strokeWidth={2.2} />
            <span className="hidden sm:inline">Beli Lisensi</span>
            <span className="sm:hidden">Lisensi</span>
          </button>
        </div>
      </div>

      {/* row 2 — workspace tabs + tools */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 sm:px-6 border-b border-line">
        <div className="flex items-center gap-5 shrink-0 py-0.5 max-w-full overflow-x-auto no-scrollbar">
          <Tab active={mode === 'canvas'} onClick={() => selectMode('canvas')}>
            Canvas
          </Tab>
          <Tab
            active={mode === 'svg'}
            onClick={() => selectMode('svg')}
            locked={!premium}
            title="SVG Motion (Khusus Lisensi Premium)"
          >
            SVG Motion
          </Tab>

          <span className="w-px h-4 bg-line shrink-0" />

          <Tab
            active={mode === 'canvas' && editorTab === 'code'}
            onClick={() => {
              setMode('canvas');
              setEditorTab('code');
            }}
          >
            <CodeXml className="w-3.5 h-3.5" strokeWidth={2} />
            Kode JS
          </Tab>
          <Tab
            active={mode === 'canvas' && editorTab === 'visual'}
            onClick={() => {
              setMode('canvas');
              setEditorTab('visual');
            }}
          >
            <Layers className="w-3.5 h-3.5" strokeWidth={2} />
            Visual Layer
          </Tab>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 py-2">
          <button
            type="button"
            onClick={() => setTerminalOpen((v) => !v)}
            title="Tampilkan / Sembunyikan Floating Editor Kode"
            className={cx('btn', terminalOpen ? 'bg-ink/[0.06] text-ink' : 'btn-ghost')}
          >
            <TerminalSquare className="w-3.5 h-3.5" strokeWidth={2} />
            <span className="hidden sm:inline">{terminalOpen ? 'Sembunyikan Terminal' : 'Terminal Editor'}</span>
            <span className="md:hidden">Terminal</span>
          </button>

          <button
            type="button"
            onClick={() => openModal({ type: 'prompt' })}
            title="Dapatkan prompt generator AI siap pakai"
            className="btn btn-line"
          >
            <Wand2 className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Prompt AI</span>
          </button>

          <Dropdown
            width="w-52"
            trigger={({ toggle }) => (
              <button type="button" onClick={toggle} className="btn btn-line" title="Pilih AI Generator Online">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
                <span className="hidden sm:inline">AI Generators</span>
                <ChevronDown className="w-3 h-3 text-ink-faint" strokeWidth={2.4} />
              </button>
            )}
          >
            {() => (
              <div className="space-y-0.5">
                <p className="px-2 pb-1 pt-0.5 label">Buka generator</p>
                {AI_GENERATORS.map((g) => (
                  <a
                    key={g.name}
                    href={g.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[11.5px] text-ink-soft hover:bg-ink/[0.05] hover:text-ink transition-colors"
                  >
                    <span className="font-medium">{g.name}</span>
                    <span className="text-[9.5px] font-mono text-ink-faint">{g.hint}</span>
                  </a>
                ))}
              </div>
            )}
          </Dropdown>

          <button
            type="button"
            onClick={() => {
              if (!premium) {
                pushToast({
                  title: 'PREMIUM REQUIRED',
                  message: 'Fitur Render Bulk ZIP Massal hanya tersedia untuk Lisensi Premium!',
                  tone: 'premium',
                });
                openModal({ type: 'license' });
                return;
              }
              openModal({ type: 'bulk' });
            }}
            title="Bulk ZIP (Khusus Lisensi Premium)"
            className="btn btn-line"
          >
            <FolderArchive className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Bulk ZIP</span>
            {!premium && <Lock className="w-3 h-3 text-ink-faint" strokeWidth={2} />}
          </button>
        </div>
      </div>
    </header>
  );
}
