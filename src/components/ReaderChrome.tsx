import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronLeft, Moon, Sun, X } from 'lucide-react';
import { useStore } from '../store';
import type { UiTheme } from '../types';

const skins = [
  { id: 'night', name: '电影夜景', icon: Moon },
  { id: 'day', name: '纸本小说', icon: Sun },
] as const;

export function SkinPicker({ onChange }: { onChange: (theme: UiTheme) => void }) {
  const { prefs } = useStore();
  return (
    <div className="skins" role="group" aria-label="阅读皮肤">
      {skins.map(({ id, name, icon: Icon }) => {
        const active = prefs.theme === id;
        return (
          <button key={id} type="button" className="skin" aria-pressed={active}
            onClick={() => onChange(id)}>
            <span className={`swatch ${id}`} />
            <span><Icon size={16} />{name}{active && <Check size={16} />}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ThemeToggle() {
  const { prefs, setTheme } = useStore();
  const next = prefs.theme === 'day' ? skins[0] : skins[1];
  return (
    <button className="icon-btn" type="button" title={`切换到${next.name}`}
      aria-label={`切换到${next.name}`} onClick={() => setTheme(next.id)}>
      <next.icon />
    </button>
  );
}

export function PageBar({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="topbar">
      <Link to="/" className="back"><ChevronLeft />书架</Link>
      <h1>{title}</h1>
      <div className="tools">{children ?? <ThemeToggle />}</div>
    </header>
  );
}

export function ReaderAppearance() {
  const { setTheme } = useStore();
  const dialog = useRef<HTMLDialogElement>(null);
  const [size, setSize] = useState(() => {
    const saved = Number(localStorage.getItem('simreader.fontSize'));
    return saved >= 16 && saved <= 26 ? saved : 18;
  });
  useEffect(() => {
    document.documentElement.style.setProperty('--reading-size', `${size}px`);
  }, [size]);
  return (
    <>
      <button className="icon-btn letters" type="button" aria-label="阅读外观"
        onClick={() => dialog.current?.showModal()}>Aa</button>
      <dialog ref={dialog} className="sheet" aria-label="阅读外观"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}>
        <div className="sheet-inner">
          <div className="section-title">
            <h2>阅读外观</h2>
            <button type="button" className="icon-btn" aria-label="关闭外观"
              onClick={() => dialog.current?.close()}><X /></button>
          </div>
          <SkinPicker onChange={setTheme} />
          <label className="size-row">
            霞鹜文楷
            <input type="range" min={16} max={26} value={size} aria-label="正文字号"
              onChange={(e) => {
                setSize(Number(e.target.value));
                localStorage.setItem('simreader.fontSize', e.target.value);
              }} />
            {size} px
          </label>
        </div>
      </dialog>
    </>
  );
}
