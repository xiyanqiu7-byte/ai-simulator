import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronRight, CloudDownload, FilePlus2, KeyRound, Plus, Settings2, Trash2 } from 'lucide-react';
import { CoverPicker } from '../components/CoverPicker';
import { ThemeToggle } from '../components/ReaderChrome';
import { useStore } from '../store';
import type { SaveGame } from '../types';

function position(save: SaveGame) {
  if (save.phase === 'setup') return '填写设定中';
  if (save.phase === 'prologue') return '待确认前置剧情';
  const index = save.turns.at(-1)?.index;
  return index ? `第 ${index} 回` : '序章';
}

export function HomePage() {
  const { api, saves, packs, activeSave, selectSave, removeSave } = useStore();
  const nav = useNavigate();
  const [editing, setEditing] = useState(false);
  const [choosing, setChoosing] = useState<SaveGame | null>(null);
  const ordered = [...saves].sort((a, b) => b.updatedAt - a.updatedAt);
  const recent = activeSave ?? ordered[0];
  function open(save: SaveGame) {
    selectSave(save.id);
    nav(save.phase === 'setup' ? '/setup' : '/play');
  }

  return (
    <div className="page page-home">
      <header className="home-head">
        <h1><img src="/dream-192.png" width="34" height="34" alt="" />模拟器阅读器</h1>
        <div className="tools">
          <ThemeToggle />
          <Link to="/settings" className="icon-btn" aria-label="设定" title="设定"><Settings2 /></Link>
        </div>
      </header>

      <section className={`home-hero${recent ? ' has-books' : ''}`}>
        <div className="hero-copy">
          <div className="kicker">{recent ? `上次读到 · ${position(recent)}` : '序章'}</div>
          <h2>{recent?.name ?? '故事的第一页'}</h2>
          {recent ? (
            <button className="btn btn-primary" onClick={() => open(recent)}>
              {recent.phase === 'setup' ? '继续设定' : '继续阅读'}<ArrowRight />
            </button>
          ) : (
            <Link className="btn btn-primary" to={packs.length ? '/new' : '/settings#import'}>
              {packs.length ? '新建对局' : '导入模拟器'}<ArrowRight />
            </Link>
          )}
        </div>
      </section>
      <main>
        <div className="section-title">
          <h2>{recent ? '我的书架' : '阅读准备'}</h2>
          <div className="tools">
            {recent && <button className="text-btn" onClick={() => setEditing(!editing)}>
              {editing ? '完成' : '管理'}
            </button>}
            {recent && (
              <Link to="/new" className="text-btn"><Plus size={16} />新建对局</Link>
            )}
          </div>
        </div>
        {recent && (
          <div className="library">
            {ordered.map((s) => (
              <div className="volume" key={s.id}>
                <button className="save-item" title={`${s.name} · ${s.packTitle}`}
                  aria-label={editing ? `换封面 ${s.name}` : `${s.name} · ${s.packTitle} · ${position(s)}`}
                  onClick={() => editing ? setChoosing(s) : open(s)}>
                  <span className="cover">
                    <img src={`/covers/${s.coverId}.webp`} loading="lazy" alt="" />
                    {editing && <span>换封面</span>}
                  </span>
                  <span className="book-copy">
                    <strong>{s.name}</strong>
                    <span>{s.packTitle}</span>
                    <small>{position(s)}</small>
                  </span>
                </button>
                {editing && <button className="icon-btn danger" aria-label={`删除存档 ${s.name}`}
                  onClick={() => {
                    if (confirm(`删除存档「${s.name}」？`)) {
                      removeSave(s.id);
                      if (ordered.length === 1) setEditing(false);
                    }
                  }}><Trash2 /></button>}
              </div>
            ))}
          </div>
        )}
        <nav className="quick-links" aria-label="书架工具">
          <Link to="/settings#api">
            <KeyRound /><span>AI 接口<small>{api.apiKey ? api.model : '配置生成故事的模型与密钥'}</small></span><ChevronRight />
          </Link>
          <Link to="/settings#import">
            <FilePlus2 /><span>模拟器管理<small>{packs.length ? `已导入 ${packs.length} 个模拟器` : '粘贴玩法、上传文件或试用示例'}</small></span><ChevronRight />
          </Link>
          <Link to="/settings#sync">
            <CloudDownload /><span>进度同步<small>备份或导入其他设备的存档</small></span><ChevronRight />
          </Link>
        </nav>
      </main>
      {choosing && <CoverPicker save={choosing} onClose={() => setChoosing(null)} />}
    </div>
  );
}
