import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { Turn } from '../types';

export function TurnSheet({
  open,
  turns,
  activeIndex,
  onClose,
  onSelect,
}: {
  open: boolean;
  turns: Turn[];
  activeIndex: number;
  onClose: () => void;
  onSelect: (index: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  return (
    <dialog ref={dialog} className="sheet" aria-label="回合目录" onCancel={onClose}
      onClick={(e) => { if (e.target === dialog.current) onClose(); }}>
      <div className="sheet-inner">
        <div className="section-title">
          <h2>回合目录</h2>
          <button type="button" className="icon-btn" aria-label="关闭目录" onClick={onClose}><X /></button>
        </div>
        <div className="sheet-list">
          {turns.length === 0 ? (
            <p className="empty">还没有回合</p>
          ) : (
            [...turns].reverse().map((t) => (
              <button
                key={t.id}
                type="button"
                className={`sheet-item${t.index === activeIndex ? ' active' : ''}`}
                onClick={() => {
                  onSelect(t.index);
                  onClose();
                }}
              >
                <div className="t">
                  {t.index === 0 ? '序章' : `第 ${t.index} 回`} · {t.title}
                </div>
                <div className="s">
                  {t.timeLabel || t.phase || t.summary.slice(0, 40)}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </dialog>
  );
}
