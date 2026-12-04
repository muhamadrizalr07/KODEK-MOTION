import { ArrowRight } from 'lucide-react';
import { useStudio } from '../../store.jsx';
import Modal from '../Modal.jsx';

const FEATURES = [
  { title: 'Resolusi 4K UHD', desc: 'Bebas dari batas 2K' },
  { title: 'Durasi tanpa batas', desc: 'Render panjang tanpa limit' },
  { title: 'SVG Motion', desc: 'Generator SVG multi-layer' },
  { title: 'AI Image to Code', desc: 'Gemini bulk & image to code' },
  { title: 'Enlarge MB bebas', desc: 'Padding file > 20 MB' },
  { title: 'Komersial microstock', desc: 'Siap Shutterstock & Freepik' },
];

export default function PromoModal() {
  const { closeModal, openModal, pushToast, setPromoSeen } = useStudio();

  const dismiss = () => {
    closeModal();
    setPromoSeen?.();
  };

  return (
    <Modal onClose={dismiss} maxWidth="max-w-lg" className="!p-0" hideClose>
      <button
        type="button"
        onClick={dismiss}
        className="absolute top-4 right-4 z-20 text-ink-faint hover:text-ink transition"
        aria-label="Tutup"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
        </svg>
      </button>

      <div className="p-6 sm:p-7">
        <p className="label flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
          Promo pengguna baru
        </p>

        <h2 className="mt-3 font-display text-[26px] sm:text-[30px] leading-[1.08] font-bold tracking-[-0.03em]">
          Full access <span className="text-accent">14 hari</span>
          <br />
          hanya Rp 10.000.
        </h2>
        <p className="mt-2.5 text-[12px] leading-relaxed text-ink-soft max-w-sm">
          Render tanpa batas dan seluruh fitur studio terbuka — untuk microstock dan konten visual Anda.
        </p>

        <div className="mt-5 flex items-center justify-between gap-4 border-y border-line py-4">
          <div>
            <p className="text-[12px] font-semibold">Paket akses 14 hari</p>
            <p className="text-[11px] text-ink-faint mt-0.5">Aktivasi instan · bebas watermark</p>
            <span className="inline-block mt-2 text-[9px] font-mono uppercase tracking-[0.1em] text-accent">
              Hemat 85%
            </span>
          </div>
          <div className="text-right">
            <p className="font-display text-[24px] leading-none font-bold tracking-[-0.02em] tabular">Rp 10.000</p>
            <p className="text-[11px] text-ink-faint line-through mt-1">Rp 75.000</p>
          </div>
        </div>

        <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2">
          {FEATURES.map((f) => (
            <li key={f.title} className="flex items-start gap-2">
              <span className="mt-[7px] w-1 h-1 rounded-full bg-accent shrink-0" />
              <span className="min-w-0">
                <span className="block text-[11.5px] font-medium leading-tight">{f.title}</span>
                <span className="block text-[10.5px] text-ink-faint leading-snug">{f.desc}</span>
              </span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => openModal({ type: 'license', tab: 'order' })}
          className="btn btn-accent h-11 w-full mt-5 text-[12px]"
        >
          Beli lisensi sekarang (Rp 10K)
          <ArrowRight className="w-4 h-4" strokeWidth={2} />
        </button>

        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => openModal({ type: 'license', tab: 'activate' })}
            className="btn btn-line flex-1 h-10 text-[11.5px]"
          >
            Masukkan lisensi / paket lain
          </button>
          <button
            type="button"
            onClick={() => {
              dismiss();
              pushToast({
                title: 'FREE ACCESS',
                message: 'Batas 2K & 15 detik — upgrade kapan saja.',
                tone: 'info',
              });
            }}
            className="btn btn-ghost h-10 text-[11px] text-ink-faint"
          >
            Coba gratis
          </button>
        </div>

        <p className="mt-3 text-[10px] text-ink-faint">
          Pembayaran via Lynk.id · QRIS, DANA, GoPay, OVO, ShopeePay, transfer bank
        </p>
      </div>
    </Modal>
  );
}
