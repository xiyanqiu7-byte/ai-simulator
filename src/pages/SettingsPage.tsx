import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, CloudDownload, FilePlus2, KeyRound, NotebookPen, SlidersHorizontal, UserRound } from 'lucide-react';
import { PageBar, SkinPicker } from '../components/ReaderChrome';
import { redistillRulesDigest } from '../lib/api';
import { createPackFromMarkdown } from '../lib/pack';
import {
  applyFullBackup,
  buildFullBackup,
  exportFullBackup,
  exportSaveJson,
  parseBackup,
} from '../lib/storage';
import { useStore } from '../store';
import type { ApiSettings, FocusPref, PacePref, PlayerPrefs } from '../types';
import { FOCUS_OPTIONS, PACE_OPTIONS } from '../types';

export function SettingsPage() {
  const {
    api,
    setApi,
    prefs,
    setPrefs,
    setTheme,
    packs,
    addPack,
    updatePack,
    removePack,
    activeSave,
    persistSave,
    saves,
    refresh,
  } = useStore();
  const [draft, setDraft] = useState<ApiSettings>(api);
  const [prefsDraft, setPrefsDraft] = useState<PlayerPrefs>({
    ...prefs,
    theme: prefs.theme || 'night',
  });
  const [importText, setImportText] = useState('');
  const [msg, setMsg] = useState('');
  const [notes, setNotes] = useState(activeSave?.characterNotes ?? '');
  const [syncPaste, setSyncPaste] = useState('');
  const [includeApi, setIncludeApi] = useState(false);
  const [redistilling, setRedistilling] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const backupRef = useRef<HTMLInputElement>(null);
  const { hash } = useLocation();
  useEffect(() => {
    const section = document.getElementById(hash.slice(1));
    if (section instanceof HTMLDetailsElement) {
      section.open = true;
      section.scrollIntoView({ block: 'start' });
    }
  }, [hash]);
  useEffect(() => {
    setDraft(api);
  }, [api]);
  useEffect(() => {
    setNotes(activeSave?.characterNotes ?? '');
  }, [activeSave?.id, activeSave?.characterNotes]);
  useEffect(() => {
    if (!msg || redistilling) return;
    const timer = window.setTimeout(() => setMsg(''), 4500);
    return () => window.clearTimeout(timer);
  }, [msg, redistilling]);

  function saveApi() {
    setApi(draft);
    setMsg('API 设定已保存到本机');
  }

  function savePrefs() {
    setPrefs({ ...prefsDraft, theme: prefsDraft.theme || 'night' });
    setMsg('阅读偏好已保存（下一回合生成起生效）');
  }

  function toggleFocus(id: FocusPref) {
    setPrefsDraft((prev) => {
      const has = prev.focus.includes(id);
      return {
        ...prev,
        focus: has ? prev.focus.filter((f) => f !== id) : [...prev.focus, id],
      };
    });
  }

  function importMd() {
    const text = importText.trim();
    if (!text) {
      setMsg('请粘贴模拟器规则文本');
      return;
    }
    const pack = createPackFromMarkdown(text);
    addPack(pack);
    setImportText('');
    setMsg(`已导入：${pack.title}`);
  }

  async function onFile(file: File) {
    const text = await file.text();
    const pack = createPackFromMarkdown(text);
    addPack(pack);
    setMsg(`已导入：${pack.title}`);
  }

  function saveNotes() {
    if (!activeSave) return;
    persistSave({
      ...activeSave,
      characterNotes: notes,
      updatedAt: Date.now(),
    });
    setMsg('角色写入已保存');
  }

  async function onRedistillDigest() {
    if (!activeSave) return;
    if (!api.apiKey.trim()) {
      setMsg('请先填写并保存 API Key');
      return;
    }
    setRedistilling(true);
    setMsg('正在重新精炼规则卡…');
    try {
      const digest = await redistillRulesDigest(api, activeSave.packRules);
      persistSave({
        ...activeSave,
        rulesDigest: digest,
        updatedAt: Date.now(),
      });
      const pack = packs.find((p) => p.id === activeSave.packId);
      if (pack) {
        updatePack({ ...pack, rulesDigest: digest });
      }
      setMsg('规则卡已重新精炼，下一回合起生效');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '精炼失败');
    } finally {
      setRedistilling(false);
    }
  }

  async function copyBackup() {
    const backup = buildFullBackup(includeApi);
    const text = JSON.stringify(backup);
    try {
      await navigator.clipboard.writeText(text);
      setMsg('已复制全部进度到剪贴板，可粘贴到另一台设备导入');
    } catch {
      setSyncPaste(text);
      setMsg('无法直接复制，已填入下方文本框，请手动全选复制');
    }
  }

  function doImportBackup(raw: string, mode: 'merge' | 'replace') {
    try {
      const backup = parseBackup(raw);
      if (mode === 'replace') {
        if (!confirm('将用备份覆盖本机全部存档与模拟器，确定？')) return;
      }
      const r = applyFullBackup(backup, mode);
      refresh();
      setSyncPaste('');
      setMsg(
        `已${mode === 'merge' ? '合并' : '覆盖'}导入：${r.saves} 个存档，${r.packs} 个模拟器`,
      );
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '导入失败');
    }
  }

  return (
    <div className="page">
      <PageBar title="设定">
        {activeSave && (
          <Link to={activeSave.phase === 'setup' ? '/setup' : '/play'} className="text-btn">对局</Link>
        )}
      </PageBar>

      <div className="panel settings">
        {msg && <div role="status" className="toast">{msg}</div>}
        <h2>阅读皮肤</h2>
        <SkinPicker onChange={(theme) => {
          setPrefsDraft((prev) => ({ ...prev, theme }));
          setTheme(theme);
        }} />

        <details className="card collapsible">
          <summary><BookOpen />游玩指南</summary>
          <p className="muted" style={{ marginBottom: '0.65rem' }}>
            正式地址：
            <a
              href="https://ai-simulator-sooty.vercel.app/"
              target="_blank"
              rel="noreferrer"
            >
              https://ai-simulator-sooty.vercel.app/
            </a>
            <br />
          </p>
          <ol className="guide-list">
            <li>
              <strong>填 API</strong>
              ：在下方填入你自己的接口（兼容 OpenAI 格式即可），点「保存 API」。Key 只存在本机。
            </li>
            <li>
              <strong>导入玩法</strong>
              ：把完整模拟器规则（Markdown）粘贴到「导入模拟器」，或选文件导入。
            </li>
            <li>
              <strong>开新局</strong>
              ：在书架点「新建对局」，选模拟器并按提示填写人设或由 AI 引导。长规则在首次开局时精炼成规则卡，后续回合复用。
            </li>
            <li>
              <strong>边读边玩</strong>
              ：点右上角「Aa」切换皮肤或调整字号。读完点底部「选择我的行动」，也可以自己写。生成时尽量别锁屏或切走。
            </li>
            <li>
              <strong>翻以前的回合</strong>
              ：点左上角的列表图标打开回合目录，看完点「回到最新」继续玩。
            </li>
            <li>
              <strong>换手机 / 换浏览器</strong>
              ：进度在本机，不自动上云。请用本页最下方「进度同步」导出备份再导入。桌面快捷方式与普通浏览器有时是两套存档，删入口前务必先备份。
            </li>
          </ol>
          <p className="muted" style={{ marginBottom: 0 }}>
            手机可将页面「添加到主屏幕」，更像独立 App；链接也可发给朋友，每人用自己的 API。
          </p>
        </details>

        <details className="card collapsible" id="api">
          <summary><KeyRound />AI 接口</summary>
          <p className="muted">
            游玩需要使用你自己的 API（兼容 OpenAI 格式的接口均可）。
          </p>
          <div className="field">
            <label htmlFor="base-url">Base URL</label>
            <input
              id="base-url"
              value={draft.baseUrl}
              onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
              placeholder="https://api.openai.com/v1"
            />
          </div>
          <div className="field">
            <label htmlFor="api-key">API Key</label>
            <input
              id="api-key"
              type="password"
              value={draft.apiKey}
              onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
              placeholder="sk-..."
              autoComplete="off"
            />
          </div>
          <div className="field">
            <label htmlFor="model">模型</label>
            <input
              id="model"
              value={draft.model}
              onChange={(e) => setDraft({ ...draft, model: e.target.value })}
              placeholder="gpt-4o-mini"
            />
          </div>
          <div className="field">
            <label htmlFor="temperature">温度 ({draft.temperature})</label>
            <input
              id="temperature"
              type="range"
              min={0}
              max={1.5}
              step={0.05}
              value={draft.temperature}
              onChange={(e) =>
                setDraft({ ...draft, temperature: Number(e.target.value) })
              }
            />
          </div>
          <button type="button" className="btn btn-primary" onClick={saveApi}>
            保存 API
          </button>
          <p className="muted" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
            备注：存档与 API 都保存在本机浏览器。换手机/电脑接着玩时，请用页面最下方的「进度同步」。
          </p>
        </details>

        <details className="card collapsible">
          <summary><SlidersHorizontal />阅读偏好</summary>
          <p className="muted">
            影响叙述侧重点；优先级低于模拟器的玩法与每回合展示格式。改完请保存，下一回合起生效。
          </p>
          <div className="field">
            <label>推进偏好</label>
            <div className="pref-options">
              {PACE_OPTIONS.map((opt) => (
                <label key={opt.id} className="pref-chip">
                  <input
                    type="radio"
                    name="pace"
                    checked={prefsDraft.pace === opt.id}
                    onChange={() =>
                      setPrefsDraft((p) => ({ ...p, pace: opt.id as PacePref }))
                    }
                  />
                  <span>
                    <strong>{opt.label}</strong>
                    <small>{opt.hint}</small>
                  </span>
                </label>
              ))}
            </div>
          </div>
          <div className="field">
            <label>描写侧重（可多选，可不选）</label>
            <div className="pref-checks">
              {FOCUS_OPTIONS.map((opt) => (
                <label key={opt.id} className="pref-check">
                  <input
                    type="checkbox"
                    checked={prefsDraft.focus.includes(opt.id)}
                    onChange={() => toggleFocus(opt.id)}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
          <button type="button" className="btn btn-primary" onClick={savePrefs}>
            保存阅读偏好
          </button>
        </details>

        <details className="card collapsible" id="import">
          <summary><FilePlus2 />导入模拟器</summary>
          <div className="field">
            <label htmlFor="rules">粘贴完整规则 Markdown</label>
            <textarea
              id="rules"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="在这里粘贴模拟器的世界观、角色与玩法…"
            />
          </div>
          <div className="row-actions">
            <button type="button" className="btn btn-primary" onClick={importMd}>
              导入文本
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => fileRef.current?.click()}
            >
              从文件导入
            </button>
            <button
              type="button"
              className="btn"
              onClick={async () => {
                const res = await fetch('/sample-hk-child.md');
                const text = await res.text();
                const pack = createPackFromMarkdown(text);
                addPack(pack);
                setMsg(`已导入示例：${pack.title}`);
              }}
            >
              导入示例
            </button>
            {packs.length > 0 && <Link className="btn" to="/new">新建对局</Link>}
            <input
              ref={fileRef}
              type="file"
              accept=".md,.txt,text/plain,text/markdown"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onFile(f);
                e.target.value = '';
              }}
            />
          </div>
          {packs.map((p) => (
            <div
              key={p.id}
              style={{
                marginTop: '0.75rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border)',
              }}
            >
              <strong>{p.title}</strong>
              <div className="muted">
                {p.setupMode === 'guided' ? 'AI 引导开局' : '开局前填表'}
                {p.fillTemplate
                  ? ` · 提纲约 ${p.fillTemplate.split('\n').filter(Boolean).length} 行`
                  : ''}
              </div>
              <button
                type="button"
                className="btn btn-danger"
                style={{ marginTop: '0.4rem' }}
                onClick={() => {
                  if (confirm(`移除「${p.title}」？`)) removePack(p.id);
                }}
              >
                移除
              </button>
            </div>
          ))}
        </details>

        {activeSave ? (
          <details className="card collapsible">
            <summary><UserRound />角色写入</summary>
            <p className="muted">当前存档：{activeSave.name}。人设修改从下一回合生效。</p>
            <div className="field">
              <label htmlFor="character-notes">写入内容</label>
              <textarea
                id="character-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <button type="button" className="btn" onClick={saveNotes}>
              保存写入
            </button>
          </details>
        ) : null}

        <details className="card collapsible">
          <summary><NotebookPen />规则原文 / 精简卡</summary>
          {activeSave ? (
            <>
              {activeSave.rulesDigest ? (
                <>
                  <p className="muted">对局实际使用的规则精简卡：</p>
                  <pre
                    style={{
                      whiteSpace: 'pre-wrap',
                      fontSize: '0.75rem',
                      maxHeight: '28vh',
                      overflow: 'auto',
                      color: 'var(--text-muted)',
                      marginBottom: '0.75rem',
                    }}
                  >
                    {activeSave.rulesDigest}
                  </pre>
                </>
              ) : (
                <p className="muted">尚未精炼规则卡（开局或下一章生成时会自动生成）。</p>
              )}
              <button
                type="button"
                className="btn"
                style={{ marginBottom: '0.75rem' }}
                disabled={redistilling || !activeSave.packRules?.trim()}
                onClick={() => void onRedistillDigest()}
              >
                {redistilling ? '精炼中…' : '重新精炼规则卡'}
              </button>
              <p className="muted" style={{ marginBottom: '0.75rem', fontSize: '0.85rem' }}>
                旧精简卡可能丢掉「每回合展示」等要点；重炼后写入当前存档与模拟器缓存，下一回合生效。
              </p>
              <p className="muted">模拟器原文（仅备份查看，对局不再每轮发送）：</p>
              <pre
                style={{
                  whiteSpace: 'pre-wrap',
                  fontSize: '0.75rem',
                  maxHeight: '40vh',
                  overflow: 'auto',
                  color: 'var(--text-muted)',
                }}
              >
                {activeSave.packRules}
              </pre>
            </>
          ) : (
            <p className="muted">打开某个存档后，可在此查看规则精简卡与原文。</p>
          )}
        </details>

        <details className="card collapsible" id="sync">
          <summary><CloudDownload />进度同步</summary>
          <p className="muted">
            换设备时：在这边导出/复制 → 用微信等传到另一台 → 粘贴后合并导入。不必两边同时打开。
          </p>
          <label className="check-row">
            <input
              type="checkbox"
              checked={includeApi}
              onChange={(e) => setIncludeApi(e.target.checked)}
            />
            导出时包含 API Key（仅在自己的设备间勾选）
          </label>
          <div className="row-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                exportFullBackup(includeApi);
                setMsg('已下载全量备份 JSON');
              }}
            >
              导出全部进度
            </button>
            <button type="button" className="btn" onClick={() => void copyBackup()}>
              复制进度到剪贴板
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => backupRef.current?.click()}
            >
              从文件导入
            </button>
            <input
              ref={backupRef}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                void f.text().then((t) => doImportBackup(t, 'merge'));
                e.target.value = '';
              }}
            />
          </div>
          <div className="field" style={{ marginTop: '0.75rem' }}>
            <label htmlFor="backup">粘贴进度 JSON</label>
            <textarea
              id="backup"
              value={syncPaste}
              onChange={(e) => setSyncPaste(e.target.value)}
              placeholder="在此粘贴备份文本…"
              className="fill-area"
              style={{ minHeight: '6rem' }}
            />
          </div>
          <div className="row-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!syncPaste.trim()}
              onClick={() => doImportBackup(syncPaste, 'merge')}
            >
              合并导入
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={!syncPaste.trim()}
              onClick={() => doImportBackup(syncPaste, 'replace')}
            >
              覆盖导入
            </button>
          </div>
          {saves.length > 0 ? (
            <details style={{ marginTop: '0.75rem' }}>
              <summary className="muted">单独导出某个存档</summary>
              {saves.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="btn"
                  style={{
                    display: 'block',
                    width: '100%',
                    marginTop: '0.4rem',
                  }}
                  onClick={() => exportSaveJson(s)}
                >
                  导出：{s.name}
                </button>
              ))}
            </details>
          ) : null}
        </details>
      </div>
    </div>
  );
}
