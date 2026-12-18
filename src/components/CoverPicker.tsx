import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { covers } from '../lib/covers';
import { useStore } from '../store';
import type { SaveGame } from '../types';

export function CoverPicker({ save, onClose }: { save: SaveGame; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { setCover } = useStore();
  const [error, setError] = useState(false);

  useEffect(() => { dialog.current?.showModal(); }, []);

  function choose(id: string) {
    try {
      setCover(save.id, id);
      dialog.current?.close();
    } catch {
      setError(true);
    }
  }

  return (
    <dialog ref={dialog} className="sheet" aria-label="更换封面" onClose={onClose}
      onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      <div className="sheet-inner">
        <div className="section-title">
          <div>
            <h2>更换封面</h2>
            <p className="muted">{save.name} · {save.packTitle}</p>
          </div>
          <button className="icon-btn" aria-label="关闭封面选择" onClick={() => dialog.current?.close()}><X /></button>
        </div>
        {error && <p className="error" role="alert">未能保存封面，请检查浏览器可用空间。</p>}
        <div className="cover-options">
          {covers.map(c => (
            <button key={c.id} aria-pressed={save.coverId === c.id} onClick={() => choose(c.id)}>
              <img src={`/covers/${c.id}.webp`} alt={c.title} />
              {save.coverId === c.id && <Check size={20} />}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
