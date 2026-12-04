import { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, Check, Crown, KeyRound, ShoppingCart, Trash2 } from 'lucide-react';
import { useStudio } from '../../store.jsx';
import Modal from '../Modal.jsx';
import { cx } from '../ui.jsx';

const PLANS = [
  {
    id: 'lifetime',
    name: 'Lifetime',
    badge: 'Paling hemat',
    sub: 'Akses selamanya',
    price: 'Rp 65.000',
    desc: 'Sekali bayar, akses seumur hidup tanpa perpanjangan.',
    highlight: true,
  },
  {
    id: 'month',
    name: '1 bulan',
    badge: 'Populer',
    sub: 'Akses 30 hari',
    price: 'Rp 25.000',
    desc: 'Cocok untuk produksi microstock dan proyek bulanan.',
  },
  {
    id: 'trial',
    name: '14 hari',
    badge: 'Coba dulu',
    sub: 'Akses 14 hari',
    price: 'Rp 10.000',
    desc: 'Paket hemat untuk uji coba dan eksplorasi fitur.',
  },
];

const FEATURES = [
  'Resolusi 4K UHD (3840×2160)',
  'Durasi render hingga 60 detik',
  'QuickTime MOV alpha 32-bit',
  'SVG Motion multi-layer',
  'Asset library multi-layer',
  'Bulk ZIP render massal',
  'Target minimal size & enlarge',
  'Bebas watermark komersial',
];

const STEPS = [
  'Pilih paket lisensi lalu klik Beli via Lynk.id.',
  'Anda diarahkan ke halaman transaksi Lynk.id resmi.',
  'Selesaikan pembayaran (QRIS, e-wallet, BCA, Mandiri, dll).',
  'Kode lisensi dikirim setelah pembayaran sukses.',
  'Masukkan kode di tab “Masukkan Lisensi” untuk membuka status Pro.',
];

export default function LicenseModal({ tab: initialTab = 'order' }) {
  const { closeModal, activateLicense, clearLicense, license, premium } = useStudio();
  const [tab, setTab] = useState(initialTab);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const submit = (e) => {
    e?.preventDefault();
    setError('');
    const res = activateLicense(code);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setCode('');
    setTab('benefits');
  };

  const tabs = [
    { id: 'order', label: 'Order', icon: ShoppingCart },
    { id: 'activate', label: 'Masukkan lisensi', icon: KeyRound },
    { id: 'benefits', label: 'Fitur full access', icon: BadgeCheck },
  ];

  return (
    <Modal onClose={closeModal} maxWidth="max-w-[660px]" hideClose padded={false}>
      {/* header */}
      <div className="flex items-start justify-between gap-3 p-5 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="grid place-items-center w-9 h-9 rounded-[10px] bg-ink text-white shrink-0">
            <Crown className="w-4 h-4" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <h2 className="text-[14px] font-semibold tracking-[-0.015em] leading-tight">Lisensi studio</h2>
            <p className="text-[10.5px] text-ink-faint mt-0.5">Pembayaran via Lynk.id · aktivasi instan</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={closeModal}
            className="text-ink-faint hover:text-ink transition"
            aria-label="Tutup"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* tabs */}
      <div className="flex items-center gap-6 px-5 border-b border-line">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cx(
              'relative h-10 text-[11.5px] font-medium transition-colors whitespace-nowrap',
              tab === t.id ? 'text-ink' : 'text-ink-faint hover:text-ink',
            )}
          >
            <span className="flex items-center gap-1.5">
              <t.icon className="w-3 h-3" strokeWidth={1.8} />
              {t.label}
            </span>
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
        {tab === 'order' && (
          <>
            <div className="flex items-center justify-between">
              <p className="label">Pilih paket</p>
              <p className="text-[10px] font-mono text-ink-faint">Direct link Lynk.id</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {PLANS.map((p) => (
                <div
                  key={p.id}
                  className={cx(
                    'rounded-xl border p-3.5 flex flex-col',
                    p.highlight ? 'border-ink' : 'border-line',
                  )}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={cx(
                        'text-[8.5px] font-mono uppercase tracking-[0.1em]',
                        p.highlight ? 'text-accent' : 'text-ink-faint',
                      )}
                    >
                      {p.badge}
                    </span>
                    {p.highlight && <span className="w-1.5 h-1.5 rounded-full bg-accent" />}
                  </div>
                  <h4 className="mt-2 text-[12.5px] font-semibold">{p.name}</h4>
                  <p className="text-[10.5px] text-ink-faint">{p.sub}</p>
                  <p className="mt-2.5 font-mono text-[16px] font-medium tracking-[-0.02em] tabular">{p.price}</p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-ink-faint flex-1">{p.desc}</p>
                  <a
                    href="https://lynk.id/motionstudio"
                    target="_blank"
                    rel="noreferrer"
                    className={cx('btn mt-3 !h-8 !px-2 !text-[10.5px]', p.highlight ? 'btn-accent' : 'btn-line')}
                  >
                    Beli via Lynk.id
                  </a>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-line p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <p className="text-[11px] text-ink-soft">
                <span className="font-semibold text-ink">Lifetime Rp 65.000</span> — sekali bayar, akses penuh selamanya.
              </p>
              <a
                href="https://lynk.id/motionstudio"
                target="_blank"
                rel="noreferrer"
                className="btn btn-ink !h-8 !text-[10.5px] shrink-0"
              >
                Order lifetime
                <ArrowRight className="w-3 h-3" strokeWidth={2.4} />
              </a>
            </div>

            <div>
              <p className="label mb-2">Cara pembayaran</p>
              <ol className="space-y-1.5">
                {STEPS.map((s, i) => (
                  <li key={i} className="flex gap-2 text-[11px] leading-relaxed text-ink-soft">
                    <span className="font-mono text-[10px] text-ink-faint shrink-0 pt-[1px]">{i + 1}.</span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          </>
        )}

        {tab === 'activate' && (
          <div className="space-y-3">
            <div>
              <p className="label mb-2">Kode lisensi</p>
              <form onSubmit={submit} className="space-y-2">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="MS-PRO-XXXX-2026"
                  className="field font-mono !text-[12px]"
                />
                {error && <p className="text-[10.5px] text-accent">{error}</p>}
                <button type="submit" className="btn btn-ink w-full h-10">
                  <KeyRound className="w-3.5 h-3.5" strokeWidth={2} />
                  Aktivasi lisensi
                </button>
              </form>
            </div>

            <div className="rounded-xl bg-paper p-3">
              <p className="text-[10.5px] leading-relaxed text-ink-soft">
                Kode demo: <span className="font-mono text-ink">MS-PRO-DEMO-2026</span> ·{' '}
                <span className="font-mono text-ink">MS-30D-DEMO-2026</span> ·{' '}
                <span className="font-mono text-ink">VIBE-14D-DEMO</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  const res = activateLicense('MS-PRO-DEMO-2026');
                  if (res.ok) setTab('benefits');
                }}
                className="btn btn-accent w-full h-9 mt-2.5 !text-[11px]"
              >
                <Crown className="w-3.5 h-3.5" strokeWidth={2} />
                Aktifkan demo full access
              </button>
              <p className="mt-2 text-[9.5px] leading-relaxed text-ink-faint">
                Kode demo khusus klon ini, bukan lisensi produk aslinya.
              </p>
            </div>

            {license && (
              <div className="rounded-xl border border-line p-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[11.5px] font-semibold">
                    <span className={cx('w-1.5 h-1.5 rounded-full', premium ? 'bg-emerald-500' : 'bg-accent')} />
                    {premium ? 'Lisensi aktif' : 'Lisensi kedaluwarsa'} · {license.plan}
                  </p>
                  <p className="mt-1 font-mono text-[10.5px] text-ink-soft truncate">{license.code}</p>
                  <p className="text-[10px] text-ink-faint mt-0.5">
                    {license.expiresAt
                      ? `Sampai ${new Date(license.expiresAt).toLocaleString('id-ID')}`
                      : 'Seumur hidup'}
                  </p>
                </div>
                <button type="button" onClick={clearLicense} className="btn btn-line !h-7 !px-2 !text-[10px] shrink-0">
                  <Trash2 className="w-3 h-3" strokeWidth={1.8} />
                  Hapus
                </button>
              </div>
            )}
          </div>
        )}

        {tab === 'benefits' && (
          <div className="space-y-4">
            <div>
              <p className="label mb-2">Yang terbuka</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                {FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[11px] text-ink-soft">
                    <Check className="w-3 h-3 mt-[2px] text-emerald-600 shrink-0" strokeWidth={2.6} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                ['Turbo GPU', '60 fps'],
                ['Durasi', '60 detik'],
                ['Status', premium ? 'Unlocked' : 'Locked'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-line p-3">
                  <p className="label">{k}</p>
                  <p className="mt-1.5 font-mono text-[13px] font-medium tabular">{v}</p>
                </div>
              ))}
            </div>

            {!premium && (
              <button type="button" onClick={() => setTab('order')} className="btn btn-accent w-full h-10">
                Pilih paket lisensi
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-line px-5 py-3">
        <p className="text-[10px] text-ink-faint">KODEK © 2026 · Pembayaran resmi via Lynk.id</p>
        <button type="button" onClick={closeModal} className="btn btn-ghost !h-8 !text-[11px]">
          Tutup
        </button>
      </div>
    </Modal>
  );
}
