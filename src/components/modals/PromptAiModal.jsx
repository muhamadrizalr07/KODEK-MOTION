import { useMemo, useRef, useState } from 'react';
import { ChevronDown, ClipboardCopy, Search, SlidersHorizontal } from 'lucide-react';
import { useStudio } from '../../store.jsx';
import Modal from '../Modal.jsx';
import { cx } from '../ui.jsx';
import {
  BACKGROUNDS,
  CATEGORIES,
  CONCEPT_TEMPLATES,
  FOOTAGE_PROMPTS,
  ICON_PROMPTS,
  STYLE_CATEGORIES,
  buildPrompt,
  buildTemplatePrompt,
} from '../../lib/prompts.js';

const TABS = [
  { id: 'template', label: 'Template' },
  { id: 'single', label: 'Single prompt' },
  { id: 'icon', label: 'Animasi icon' },
  { id: 'footage', label: 'Footage' },
];

function Field({ label, children, className }) {
  return (
    <div className={cx('min-w-0', className)}>
      <p className="label mb-1.5">{label}</p>
      {children}
    </div>
  );
}

function Select({ value, onChange, children }) {
  return (
    <div className="relative">
      <select value={value} onChange={(e) => onChange(e.target.value)} className="field appearance-none pr-7 !text-[11px] !h-8">
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-ink-faint"
        strokeWidth={2}
      />
    </div>
  );
}

export default function PromptAiModal() {
  const { closeModal, pushToast, config, setConfig, addLog } = useStudio();
  const [tab, setTab] = useState('template');

  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [theme, setTheme] = useState(CATEGORIES[0].themes[0]);
  const [customTheme, setCustomTheme] = useState('');
  const [scenes, setScenes] = useState(3);
  const [styleCategory, setStyleCategory] = useState(STYLE_CATEGORIES[0].id);
  const [style, setStyle] = useState(STYLE_CATEGORIES[0].styles[0]);
  const [background, setBackground] = useState('auto');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [showControls, setShowControls] = useState(true);
  const bodyRef = useRef(null);

  const cat = CATEGORIES.find((c) => c.id === category) || CATEGORIES[0];
  const styleCat = STYLE_CATEGORIES.find((c) => c.id === styleCategory) || STYLE_CATEGORIES[0];
  const finalTheme = customTheme.trim() || theme;

  const prompt = useMemo(
    () =>
      buildPrompt({
        theme: finalTheme,
        style,
        duration: config.duration,
        scenes,
        ratio: config.ratio,
        resolution: config.resolution,
        background,
      }),
    [finalTheme, style, config.duration, config.ratio, config.resolution, scenes, background],
  );

  const copy = async (text, label = 'Prompt disalin') => {
    try {
      await navigator.clipboard.writeText(text);
      pushToast({ title: 'COPIED', message: `${label} — tempel ke AI favorit Anda.`, tone: 'success' });
      addLog('📋 Prompt AI disalin.', 'success');
    } catch {
      pushToast({ title: 'COPY GAGAL', message: 'Clipboard tidak tersedia (butuh HTTPS).', tone: 'error' });
    }
  };

  /** Terapkan template ke panel kontrol — prompt langsung ikut berubah. */
  const applyTemplate = (t) => {
    setCustomTheme(t.name);
    setTheme(t.theme);
    const catHit = CATEGORIES.find((c) => c.themes.includes(t.theme));
    if (catHit) setCategory(catHit.id);
    const styleHit = STYLE_CATEGORIES.find((c) => c.styles.includes(t.style));
    if (styleHit) {
      setStyleCategory(styleHit.id);
      setStyle(t.style);
    }
    setScenes(t.scenes);
    setSelected(t.name);
    bodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    pushToast({ title: 'TEMPLATE DITERAPKAN', message: `${t.name} — sesuaikan panel di atas.`, tone: 'success' });
  };

  const applyIdea = (name) => {
    setCustomTheme(name);
    setSelected(name);
    pushToast({ title: 'IDE DITERAPKAN', message: `${name} dipakai sebagai tema.`, tone: 'info' });
  };

  const pickBackground = (bg) => {
    setBackground(bg.id);
    if (bg.id === 'transparent') setConfig({ alpha: 'alpha' });
    if (bg.id === 'green') setConfig({ alpha: 'green' });
    if (bg.id === 'blue') setConfig({ alpha: 'blue' });
    if (bg.id === 'dark') setConfig({ alpha: 'dark' });
    pushToast({ title: 'SYNC', message: `Background "${bg.label}" diterapkan. Format: ${bg.format}.`, tone: 'info' });
  };

  const cards = tab === 'icon' ? ICON_PROMPTS : tab === 'footage' ? FOOTAGE_PROMPTS : null;
  const filtered = cards?.filter(([name]) => name.toLowerCase().includes(query.toLowerCase()));

  return (
    <Modal onClose={closeModal} maxWidth="max-w-3xl" padded={false}>
      <div className="p-5 pb-4 pr-12">
        <h2 className="text-[14px] font-semibold tracking-[-0.015em]">Prompt pembuat kode canvas</h2>
        <p className="mt-1 text-[10.5px] text-ink-faint">
          Pilih template atau isi sendiri — panel kontrol di bawah selalu bisa disesuaikan, prompt ikut berubah.
        </p>
      </div>

      {/* tabs */}
      <div className="flex items-center gap-6 px-5 border-b border-line overflow-x-auto no-scrollbar">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cx(
              'relative h-10 text-[11.5px] font-medium whitespace-nowrap transition-colors',
              tab === t.id ? 'text-ink' : 'text-ink-faint hover:text-ink',
            )}
          >
            {t.label}
            <span
              className={cx(
                'absolute left-0 right-0 -bottom-px h-[2px] rounded-full',
                tab === t.id ? 'bg-accent' : 'bg-transparent',
              )}
            />
          </button>
        ))}
      </div>

      <div ref={bodyRef} className="max-h-[calc(92vh-210px)] overflow-y-auto custom-scrollbar">
        {/* persistent controls */}
        <div className="px-5 py-4 border-b border-line bg-paper/40">
          <button
            type="button"
            onClick={() => setShowControls((v) => !v)}
            className="flex items-center gap-2 mb-3 text-[10px] font-mono uppercase tracking-[0.12em] text-ink-faint hover:text-ink transition-colors"
          >
            <SlidersHorizontal className="w-3 h-3" strokeWidth={1.8} />
            Panel kontrol
            <span className="text-ink">{showControls ? '−' : '+'}</span>
          </button>

          {showControls && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <Field label="Tema">
                  <input
                    value={customTheme}
                    onChange={(e) => {
                      setCustomTheme(e.target.value);
                      setSelected(null);
                    }}
                    placeholder="Ketik tema bebas…"
                    className="field !h-8 !text-[11px]"
                  />
                </Field>
                <Field label="Kategori">
                  <Select
                    value={category}
                    onChange={(v) => {
                      setCategory(v);
                      setTheme((CATEGORIES.find((x) => x.id === v) || CATEGORIES[0]).themes[0]);
                      setCustomTheme('');
                      setSelected(null);
                    }}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Tema spesifik">
                  <Select
                    value={theme}
                    onChange={(v) => {
                      setTheme(v);
                      setCustomTheme('');
                      setSelected(null);
                    }}
                  >
                    {cat.themes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <Field label="Durasi">
                  <Select
                    value={config.duration}
                    onChange={(v) => {
                      setConfig({ duration: Number(v) });
                      pushToast({ title: 'SYNC', message: `Durasi studio → ${v} detik.`, tone: 'info' });
                    }}
                  >
                    {[5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60].map((d) => (
                      <option key={d} value={d}>
                        {d} detik
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Scene">
                  <div className="seg w-full !h-8 !p-[2px]">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <button
                        key={n}
                        type="button"
                        data-active={scenes === n}
                        onClick={() => setScenes(n)}
                        className="seg-item flex-1 px-0 !h-[24px] !text-[9.5px]"
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Rasio">
                  <div className="seg w-full !h-8 !p-[2px]">
                    {['16:9', '9:16', '1:1'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        data-active={config.ratio === r}
                        onClick={() => setConfig({ ratio: r })}
                        className="seg-item flex-1 px-0 !h-[24px] !text-[9.5px]"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Resolusi">
                  <Select value={config.resolution} onChange={(v) => setConfig({ resolution: v })}>
                    <option value="720p">720p</option>
                    <option value="1080p">1080p</option>
                    <option value="2K">2K</option>
                    <option value="4K">4K</option>
                  </Select>
                </Field>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <Field label="Kategori gaya" className="sm:col-span-2">
                  <Select
                    value={styleCategory}
                    onChange={(v) => {
                      setStyleCategory(v);
                      setStyle((STYLE_CATEGORIES.find((x) => x.id === v) || STYLE_CATEGORIES[0]).styles[0]);
                      setSelected(null);
                    }}
                  >
                    {STYLE_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Gaya visual" className="sm:col-span-2">
                  <Select
                    value={style}
                    onChange={(v) => {
                      setStyle(v);
                      setSelected(null);
                    }}
                  >
                    {styleCat.styles.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <Field label={`Background · output ${BACKGROUNDS.find((b) => b.id === background)?.format}`}>
                <div className="grid grid-cols-3 sm:grid-cols-7 gap-1.5">
                  {BACKGROUNDS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => pickBackground(b)}
                      title={b.desc}
                      className={cx(
                        'h-8 rounded-[8px] border px-1 text-[9.5px] font-medium truncate transition-all',
                        background === b.id
                          ? 'border-ink bg-ink text-white'
                          : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
                      )}
                    >
                      {b.label.replace(' (Default)', '')}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          )}
        </div>

        {/* tab content */}
        <div className="p-5 space-y-3">
          {tab === 'template' && (
            <>
              <div className="flex items-center justify-between">
                <p className="label">10 konsep siap pakai</p>
                <p className="text-[10px] text-ink-faint">
                  {selected ? `Terpilih: ${selected}` : 'Klik untuk menerapkan ke panel kontrol'}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CONCEPT_TEMPLATES.map((t) => {
                  const active = selected === t.name;
                  return (
                    <div
                      key={t.name}
                      className={cx(
                        'group rounded-xl border p-3 transition-colors',
                        active ? 'border-ink bg-paper/60' : 'border-line hover:border-line-strong',
                      )}
                    >
                      <button type="button" onClick={() => applyTemplate(t)} className="w-full text-left">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[11.5px] font-medium leading-snug flex items-center gap-1.5">
                            {active && <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />}
                            {t.name}
                          </p>
                        </div>
                        <p className="mt-1 text-[9.5px] font-mono uppercase tracking-wider text-ink-faint">
                          {t.theme} · {t.scenes} scene
                        </p>
                      </button>
                      <div className="mt-2 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => applyTemplate(t)}
                          className="text-[9.5px] font-medium text-ink-soft hover:text-ink underline underline-offset-2 decoration-line-strong"
                        >
                          Terapkan
                        </button>
                        <button
                          type="button"
                          title="Salin prompt template ini"
                          onClick={() =>
                            copy(
                              buildTemplatePrompt(t, {
                                duration: config.duration,
                                ratio: config.ratio,
                                resolution: config.resolution,
                                background,
                              }),
                              `Template "${t.name}" disalin`,
                            )
                          }
                          className="text-ink-faint hover:text-ink transition-colors"
                        >
                          <ClipboardCopy className="w-3.5 h-3.5" strokeWidth={1.8} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'single' && (
            <p className="text-[11px] leading-relaxed text-ink-faint">
              Panel kontrol di atas sudah cukup — sesuaikan tema, gaya, scene, dan background, lalu salin prompt di
              bawah.
            </p>
          )}

          {cards && (
            <>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-faint" strokeWidth={2} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={tab === 'icon' ? 'Cari preset icon…' : 'Cari preset footage…'}
                  className="field !pl-9 !h-8 !text-[11px]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filtered.map(([name, desc]) => {
                  const active = selected === name;
                  return (
                    <div
                      key={name}
                      className={cx(
                        'rounded-xl border p-3 transition-colors',
                        active ? 'border-ink bg-paper/60' : 'border-line hover:border-line-strong',
                      )}
                    >
                      <button type="button" onClick={() => applyIdea(name)} className="w-full text-left">
                        <p className="text-[11.5px] font-medium leading-snug flex items-center gap-1.5">
                          {active && <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />}
                          {name}
                        </p>
                        <p className="mt-1 text-[10.5px] leading-relaxed text-ink-faint line-clamp-2">{desc}</p>
                      </button>
                      <div className="mt-2 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => applyIdea(name)}
                          className="text-[9.5px] font-medium text-ink-soft hover:text-ink underline underline-offset-2 decoration-line-strong"
                        >
                          Pakai tema ini
                        </button>
                        <button
                          type="button"
                          title="Salin prompt"
                          onClick={() =>
                            copy(
                              buildPrompt({
                                theme: name,
                                category: tab === 'icon' ? 'Animasi Icon' : 'Footage Background',
                                style,
                                styleCategory: styleCat.label.replace(/^\S+\s/, ''),
                                duration: config.duration,
                                scenes: 1,
                                ratio: config.ratio,
                                resolution: config.resolution,
                                background: tab === 'footage' ? 'dark' : 'transparent',
                              }),
                              'Prompt disalin',
                            )
                          }
                          className="text-ink-faint hover:text-ink transition-colors"
                        >
                          <ClipboardCopy className="w-3.5 h-3.5" strokeWidth={1.8} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* prompt preview */}
          <details className="rounded-xl border border-line" open={tab === 'single'}>
            <summary className="cursor-pointer list-none px-3 py-2.5 flex items-center justify-between">
              <span className="label">Pratinjau prompt</span>
              <span className="text-[10px] font-mono text-ink-faint">{prompt.length} karakter</span>
            </summary>
            <pre className="max-h-40 overflow-y-auto custom-scrollbar border-t border-line bg-paper/60 p-3 text-[10px] leading-relaxed font-mono text-ink-soft whitespace-pre-wrap">
              {prompt}
            </pre>
          </details>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-line px-5 py-3">
        <button type="button" onClick={closeModal} className="btn btn-ghost !h-9">
          Tutup
        </button>
        <button type="button" onClick={() => copy(prompt, 'Prompt disalin')} className="btn btn-accent !h-9">
          Salin prompt
        </button>
      </div>
    </Modal>
  );
}
