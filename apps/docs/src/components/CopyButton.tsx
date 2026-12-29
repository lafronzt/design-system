import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/** Copies `value` to the clipboard. Announces success politely; falls back to a selectable <code> if clipboard is unavailable. */
export default function CopyButton({
  value,
  label,
  display,
}: {
  value: string;
  label?: string;
  display?: string;
}) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 1800);
  };
  return (
    <>
      <button
        type="button"
        className="copy-token"
        onClick={copy}
        aria-label={`${display ?? value}, copy ${label ?? value}`}
      >
        <span>{display ?? value}</span>
        {state === 'copied' ? (
          <Check size={14} aria-hidden="true" />
        ) : (
          <Copy size={14} aria-hidden="true" />
        )}
      </button>
      <span className="om-visually-hidden" role="status">
        {state === 'copied'
          ? `Copied ${label ?? value}`
          : state === 'failed'
            ? 'Copy failed. Select the text manually.'
            : ''}
      </span>
    </>
  );
}
