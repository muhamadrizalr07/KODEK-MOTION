import { useRef, useState } from 'react';
import { Copy, FolderOpen, Lock as LockIcon, Trash2, Upload } from 'lucide-react';
import { useStudio } from '../../store.jsx';

export default function AssetsPanel() {
  const { premium, openModal, assets, setAssets, pushToast, addLog } = useStudio();
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);

  if (!premium) {
    return (
      <div className="rounded-xl border border-line p-5 text-center">
        <div className="mx-auto mb-3 grid place-items-center w-9 h-9 rounded-full bg-paper">
          <LockIcon className="w-4 h-4 text-ink-faint" strokeWidth={1.8} />
        </div>
        <h3 className="text-[12.5px] font-semibold">Asset library</h3>
        <p className="mt-1.5 text-[11px] leading-relaxed text-ink-faint">
          Unggah PNG, JPG, SVG, atau WEBP sebagai layer visual terpisah.
        </p>
        <button type="button" onClick={() => openModal({ type: 'license' })} className="btn btn-ink mt-4 w-full">
          Buka premium
        </button>
      </div>
    );
  }

  const handleFiles = (fileList) => {
    const files = [...(fileList || [])];
    const allowed = /image\/(png|jpe?g|webp|svg\+xml)/;
    const next = [];
    files.forEach((file) => {
      if (!allowed.test(file.type)) {
        pushToast({
          title: 'FORMAT SALAH',
          message: `"${file.name}" tidak didukung. Gunakan PNG, JPG, WEBP, atau SVG.`,
          tone: 'error',
        });
        return;
      }
      next.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        size: file.size,
        url: URL.createObjectURL(file),
      });
    });
    if (next.length) {
      setAssets((list) => [...list, ...next]);
      addLog(`📥 ${next.length} asset dimuat.`, 'success');
      pushToast({ title: 'ASSET DIMUAT', message: `${next.length} asset ditambahkan.`, tone: 'success' });
    }
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-xl border border-dashed p-5 text-center transition-colors ${
          over ? 'border-accent bg-accent-soft' : 'border-line-strong hover:border-ink'
        }`}
      >
        <Upload className="mx-auto w-4 h-4 text-ink-faint" strokeWidth={1.6} />
        <p className="mt-2 text-[11.5px] font-medium">Pilih atau tarik gambar</p>
        <p className="mt-0.5 text-[10px] text-ink-faint">PNG · JPG · WEBP · SVG</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {assets.length === 0 ? (
        <div className="rounded-xl border border-line p-5 text-center">
          <FolderOpen className="mx-auto w-4 h-4 text-ink-faint" strokeWidth={1.6} />
          <p className="mt-2 text-[11px] text-ink-faint">Belum ada asset</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {assets.map((asset) => (
            <div key={asset.id} className="group relative rounded-xl border border-line overflow-hidden">
              <img src={asset.url} alt={asset.name} className="w-full h-16 object-cover" />
              <div className="px-2 py-1.5">
                <p className="truncate text-[10.5px] font-medium">{asset.name}</p>
                <p className="text-[9px] font-mono text-ink-faint">{(asset.size / 1024).toFixed(0)} KB</p>
              </div>
              <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  title="Duplikat"
                  onClick={() => {
                    setAssets((list) => [
                      ...list,
                      { ...asset, id: `${asset.id}-copy-${Math.random().toString(36).slice(2, 6)}` },
                    ]);
                    pushToast({ title: 'DUPLIKAT', message: 'Layer duplikat dibuat.', tone: 'success' });
                  }}
                  className="grid place-items-center w-6 h-6 rounded-md bg-surface/90 border border-line text-ink-soft hover:text-ink"
                >
                  <Copy className="w-3 h-3" strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  title="Hapus"
                  onClick={() => {
                    setAssets((list) => list.filter((a) => a.id !== asset.id));
                    pushToast({ title: 'DIHAPUS', message: `"${asset.name}" dihapus.`, tone: 'warn' });
                  }}
                  className="grid place-items-center w-6 h-6 rounded-md bg-surface/90 border border-line text-ink-soft hover:text-accent"
                >
                  <Trash2 className="w-3 h-3" strokeWidth={1.8} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
