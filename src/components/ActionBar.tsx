import { useState } from 'react';
import { ArrowUp, ChevronDown, ChevronRight, ChevronUp, PenLine, RefreshCw } from 'lucide-react';
import type { TurnOption } from '../types';

export function ActionBar({
  options,
  disabled,
  onChoose,
  onCustom,
  onRegenOptions,
  showRegen,
  expanded,
  onToggle,
  customValue,
  onCustomChange,
}: {
  options: TurnOption[];
  disabled?: boolean;
  onChoose: (opt: TurnOption) => void | Promise<void>;
  /** 成功返回 true（清空输入）；失败返回 false（保留输入） */
  onCustom: (text: string) => boolean | Promise<boolean>;
  onRegenOptions?: () => void;
  showRegen?: boolean;
  expanded: boolean;
  onToggle: () => void;
  customValue: string;
  onCustomChange: (value: string) => void;
}) {
  const [sending, setSending] = useState(false);

  if (!expanded) {
    return (
      <div className="action-bar action-bar-collapsed">
        <button
          type="button"
          className="action-peek"
          onClick={onToggle}
          aria-label="展开选项"
          aria-expanded={false}
          disabled={disabled}
        >
          {customValue.trim() ? '继续写下我的行动' : '选择我的行动'}<ChevronUp size={17} />
        </button>
      </div>
    );
  }

  return (
    <div className="action-bar action-bar-expanded">
      <button
        type="button"
        className="action-collapse"
        onClick={onToggle}
        aria-label="收起选项"
        aria-expanded="true"
      >
        这一刻，我想 <ChevronDown size={16} />
      </button>

      {options.length > 0 ? (
        <div className="options-grid">
          {options.map((opt) => (
            <button
              key={opt.key}
              type="button"
              className="option-btn"
              disabled={disabled || sending}
              onClick={() => void onChoose(opt)}
            >
              <span className="key">{opt.key}</span>
              <span>{opt.text}</span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
      ) : (
        <p className="muted" style={{ margin: '0 0 0.5rem' }}>
          暂无选项 — 可自定义行动
          {showRegen && onRegenOptions ? '，或重新生成选项' : ''}
        </p>
      )}

      {showRegen && onRegenOptions ? (
        <div className="regen-row">
          <button
            type="button"
            className="text-btn"
            disabled={disabled || sending}
            onClick={onRegenOptions}
          >
            <RefreshCw size={14} />重新生成选项
          </button>
        </div>
      ) : null}

      <form
        className="custom-row"
        onSubmit={(e) => {
          e.preventDefault();
          const t = customValue.trim();
          if (!t || disabled || sending) return;
          void (async () => {
            setSending(true);
            try {
              const ok = await onCustom(t);
              if (ok) onCustomChange('');
            } finally {
              setSending(false);
            }
          })();
        }}
      >
        <PenLine size={17} />
        <textarea
          rows={1}
          value={customValue}
          aria-label="自定义行动"
          onChange={(e) => onCustomChange(e.target.value)}
          placeholder="写下我的行动…"
          disabled={disabled || sending}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <button
          type="submit"
          className="send"
          aria-label="发送"
          disabled={disabled || sending || !customValue.trim()}
        >
          <ArrowUp size={18} />
        </button>
      </form>
    </div>
  );
}
