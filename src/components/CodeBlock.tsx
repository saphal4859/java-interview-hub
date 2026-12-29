import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import java from 'highlight.js/lib/languages/java';
import json from 'highlight.js/lib/languages/json';
import sql from 'highlight.js/lib/languages/sql';
import yaml from 'highlight.js/lib/languages/yaml';
import { Check, Copy } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CodeLang } from '../shared/types';

hljs.registerLanguage('java', java);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);

export function CodeBlock({ code, lang = 'java' }: { code: string; lang?: CodeLang }) {
  const [copied, setCopied] = useState(false);

  const highlighted = useMemo(() => {
    if (!code) return '';
    if (lang === 'text' || !hljs.getLanguage(lang)) {
      return code
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }
    return hljs.highlight(code, { language: lang }).value;
  }, [code, lang]);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--code-bg)] overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--surface-2)]/60 text-xs">
        <span className="font-mono uppercase tracking-wider text-[var(--muted)]">{lang}</span>
        <button
          type="button"
          onClick={() => void onCopy()}
          className="focus-ring inline-flex items-center gap-1 px-2 py-0.5 rounded text-[var(--muted)] hover:text-[var(--text)] transition"
        >
          {copied ? <Check size={12} className="text-[var(--success)]" /> : <Copy size={12} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3 sm:p-3.5 overflow-x-auto thin-scroll text-[11px] sm:text-xs leading-relaxed m-0 [-webkit-overflow-scrolling:touch]">
        <code dangerouslySetInnerHTML={{ __html: highlighted }} />
      </pre>
    </div>
  );
}
