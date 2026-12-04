import { useState } from 'react';
import { Check, Film, Lightbulb } from 'lucide-react';
import { useStudio } from '../../store.jsx';
import Modal from '../Modal.jsx';
import { cx } from '../ui.jsx';

const TABS = [
  { id: 'mov', label: 'QuickTime MOV' },
  { id: 'green', label: 'Green screen' },
  { id: 'nle', label: 'Kompatibilitas NLE' },
];

const ADVANTAGES = [
  {
    lead: 'Langsung drag & drop.',
    text: 'File .MOV bisa ditarik ke timeline Premiere Pro, After Effects, DaVinci Resolve, Final Cut Pro, CapCut PC, OBS Studio, dan Blender — transparan tanpa keying.',
  },
  {
    lead: 'Zero noise & dithering.',
    text: 'Tanpa subsampling YUV420 atau hardware dithering yang merusak tepi transparan. Setiap pixel RGBA dirender lossless.',
  },
  {
    lead: 'Preview checkerboard.',
    text: 'Saat mode alpha aktif, background kanvas otomatis transparan dan format unduhan disetel ke QuickTime MOV Alpha.',
  },
];

const GREEN_STEPS = [
  'Isi frame dengan hijau murni: ctx.fillStyle = "#00FF00"; ctx.fillRect(0, 0, w, h); sebelum menggambar elemen.',
  'Hindari bayangan, glow, atau gradien hijau di latar — sisa hijau terbawa saat chroma key.',
  'Pilih format MP4 (H.264) untuk green screen agar hemat ukuran dan kompatibel.',
  'Di CapCut/Premiere gunakan chroma key tolerance 30–45% dan edge feather 1–2 px.',
  'Jangan pakai elemen berwarna hijau senada agar tidak ikut terhapus keyer.',
];

const NLES = [
  ['Premiere Pro', 'Import .MOV → Set to Frame Size'],
  ['After Effects', 'Interpret Footage → Alpha = Straight'],
  ['DaVinci Resolve', 'Media Pool → Alpha Mode: Premultiplied'],
  ['Final Cut Pro', 'Alpha channel otomatis pada .MOV 32-bit'],
  ['CapCut PC', 'Drag ke timeline → langsung transparan'],
  ['OBS Studio', 'Media Source → centang Close file when inactive'],
  ['Blender', 'Movie Clip → Use Alpha = True'],
  ['VEGAS Pro', 'Alpha otomatis pada media .MOV RGBA'],
];

export default function GuidesModal() {
  const { closeModal, pushToast } = useStudio();
  const [tab, setTab] = useState('mov');

  return (
    <Modal onClose={closeModal} maxWidth="max-w-2xl" padded={false}>
      <div className="flex items-start gap-3 p-5 pb-4 pr-12">
        <div className="grid place-items-center w-9 h-9 rounded-[10px] bg-ink text-white shrink-0">
          <Film className="w-4 h-4" strokeWidth={2} />
        </div>
        <div className="min-w-0">
          <h2 className="text-[14px] font-semibold tracking-[-0.015em] leading-tight">Panduan MOV alpha transparan</h2>
          <p className="mt-1 text-[10.5px] leading-relaxed text-ink-faint">
            Menghasilkan background transparan untuk Premiere, After Effects, DaVinci, CapCut, OBS, dan microstock.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6 px-5 border-b border-line">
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

      <div className="p-5 space-y-4">
        {tab === 'mov' && (
          <>
            <div>
              <p className="label mb-2">Apple QuickTime · 32-bit RGBA</p>
              <p className="text-[11.5px] leading-relaxed text-ink-soft">
                Studio mengemas setiap frame ke kontainer QuickTime (.MOV) dengan codec PNG 32-bit RGBA lossless
                (FourCC: <span className="font-mono text-[10.5px]">'png '</span>) — alpha murni tanpa kompresi lossy
                atau noise bintik.
              </p>
            </div>
            <div>
              <p className="label mb-2">Keunggulan</p>
              <ul className="space-y-2">
                {ADVANTAGES.map((a) => (
                  <li key={a.lead} className="flex gap-2 text-[11px] leading-relaxed text-ink-soft">
                    <span className="mt-[7px] w-1 h-1 rounded-full bg-accent shrink-0" />
                    <span>
                      <span className="font-semibold text-ink">{a.lead}</span> {a.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {tab === 'green' && (
          <>
            <div>
              <p className="label mb-2">Green screen #00FF00</p>
              <p className="text-[11.5px] leading-relaxed text-ink-soft">
                Alternatif paling kompatibel untuk semua NLE. Gunakan hijau murni sebagai latar, lalu keying di
                software editing. MP4 (H.264) direkomendasikan.
              </p>
            </div>
            <ol className="space-y-2">
              {GREEN_STEPS.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-[11px] leading-relaxed text-ink-soft">
                  <span className="font-mono text-[10px] text-ink-faint shrink-0 pt-[1px]">{i + 1}.</span>
                  {s}
                </li>
              ))}
            </ol>
          </>
        )}

        {tab === 'nle' && (
          <>
            <p className="label">Pengaturan import</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
              {NLES.map(([name, note]) => (
                <div key={name} className="flex items-start gap-2">
                  <Check className="w-3 h-3 mt-[2px] text-emerald-600 shrink-0" strokeWidth={2.6} />
                  <p className="text-[11px] leading-snug">
                    <span className="font-medium">{name}</span>
                    <span className="block text-[10.5px] text-ink-faint">{note}</span>
                  </p>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-paper p-3">
              <p className="label mb-1.5">Tips export</p>
              <ul className="space-y-1 text-[10.5px] leading-relaxed text-ink-soft">
                <li>PNG sequence (ZIP) memberi alpha paling murni — import sebagai image sequence.</li>
                <li>Untuk file tunggal, MOV alpha 32-bit adalah standar industri; MP4 tidak menyimpan alpha.</li>
                <li>Bitrate 25 Mbps (FHD) atau 80 Mbps (4K) menjaga tepi alpha tetap bersih.</li>
              </ul>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
        <p className="flex items-start gap-1.5 text-[10.5px] text-ink-faint min-w-0">
          <Lightbulb className="w-3 h-3 shrink-0 mt-[1px]" strokeWidth={1.8} />
          Mode alpha menampilkan kotak catur secara real-time.
        </p>
        <button
          type="button"
          onClick={() => {
            closeModal();
            pushToast({ title: 'PANDUAN', message: 'Panduan ditutup.', tone: 'success' });
          }}
          className="btn btn-ink !h-9 shrink-0"
        >
          Mengerti
        </button>
      </div>
    </Modal>
  );
}
