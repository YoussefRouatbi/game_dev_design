import { useState } from 'react';
import { Copy, Check, Play, Terminal } from 'lucide-react';
import { CodeExample } from '../../types';
import { tokenizeLine } from '../../utils/highlight';
import { cn } from '../../utils/cn';

interface CodeViewerProps {
  examples: CodeExample[];
  jsPlaygroundCode: string;
}

export function CodeViewer({ examples, jsPlaygroundCode }: CodeViewerProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [jsOpen, setJsOpen] = useState(false);
  const [jsCode, setJsCode] = useState(jsPlaygroundCode);
  const [output, setOutput] = useState<string[]>([]);
  const [running, setRunning] = useState(false);

  const active = examples[selectedIdx] ?? examples[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard restrictions
    }
  };

  // Run JS inside a sandboxed Blob Worker with timeout
  const runJs = () => {
    setRunning(true);
    setOutput([]);
    const logs: string[] = [];
    const runner = `
      const console = {
        log: (...args) => self.postMessage({ type: 'log', data: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ') }),
        error: (...args) => self.postMessage({ type: 'err', data: args.map(String).join(' ') })
      };
      try {
        ${jsCode}
        self.postMessage({ type: 'done' });
      } catch (e) {
        self.postMessage({ type: 'err', data: e.message });
        self.postMessage({ type: 'done' });
      }
    `;
    const blob = new Blob([runner], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    const timeout = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      setOutput((prev) => [...prev, '[timeout] Execution stopped after 2s']);
      setRunning(false);
    }, 2000);

    worker.onmessage = (ev) => {
      if (ev.data.type === 'log') logs.push(ev.data.data);
      if (ev.data.type === 'err') logs.push(`Error: ${ev.data.data}`);
      if (ev.data.type === 'done') {
        clearTimeout(timeout);
        worker.terminate();
        URL.revokeObjectURL(url);
        setOutput(logs.length > 0 ? logs : ['(no console output)']);
        setRunning(false);
      }
    };
  };

  const lines = active.code.split('\n');

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-border bg-bg-secondary">
        {/* Language tabs header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-bg-tertiary/60 px-3 py-2">
          <div className="flex flex-wrap items-center gap-1">
            {examples.map((ex, i) => (
              <button
                key={ex.language}
                type="button"
                onClick={() => setSelectedIdx(i)}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-xs font-medium transition',
                  i === selectedIdx
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                    : 'text-txt-muted hover:text-txt-primary border border-transparent'
                )}
              >
                {ex.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-[11px] text-txt-muted sm:inline">
              {active.filename}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg-secondary px-2.5 py-1 text-xs text-txt-secondary hover:border-border-strong hover:text-txt-primary"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Highlighted code block */}
        <div className="overflow-x-auto bg-[#060a12] p-4 font-mono text-xs leading-6">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx}>
                  <td className="w-8 select-none pr-4 text-right text-slate-600 align-top">
                    {idx + 1}
                  </td>
                  <td className="whitespace-pre text-slate-200">
                    {tokenizeLine(line, active.language).map((tok, ti) => (
                      <span
                        key={ti}
                        className={tok.type === 'plain' ? undefined : `tok-${tok.type}`}
                      >
                        {tok.value}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Key line notes */}
        {active.highlights.length > 0 && (
          <div className="border-t border-border bg-bg-tertiary/30 px-4 py-3 space-y-1.5">
            {active.highlights.map((h, i) => (
              <div key={i} className="flex items-start gap-2 text-xs">
                <span className="shrink-0 rounded bg-purple-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-purple-300">
                  L{h.lines}
                </span>
                <span className="text-txt-secondary">{h.note}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Interactive isolated JS Runner */}
      <div className="overflow-hidden rounded-2xl border border-border bg-bg-secondary">
        <button
          type="button"
          onClick={() => setJsOpen((o) => !o)}
          className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-txt-primary hover:bg-bg-tertiary/50 transition"
        >
          <span className="inline-flex items-center gap-2">
            <Terminal className="h-4 w-4 text-emerald-400" />
            Interactive JavaScript Sandbox (Isolated Worker)
          </span>
          <span className="text-cyan-400">{jsOpen ? 'Hide' : 'Open & Run'}</span>
        </button>
        {jsOpen && (
          <div className="border-t border-border p-4 space-y-3">
            <textarea
              value={jsCode}
              onChange={(e) => setJsCode(e.target.value)}
              rows={8}
              spellCheck={false}
              className="w-full rounded-xl border border-border bg-[#060a12] p-3 font-mono text-xs leading-5 text-slate-200 focus:border-cyan-500/60 focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={runJs}
                disabled={running}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                {running ? 'Running…' : 'Run Code'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setJsCode(jsPlaygroundCode);
                  setOutput([]);
                }}
                className="rounded-lg border border-border px-3 py-1.5 text-xs text-txt-secondary hover:text-txt-primary"
              >
                Reset Snippet
              </button>
            </div>
            {output.length > 0 && (
              <div className="rounded-xl border border-border bg-[#050810] p-3 font-mono text-xs text-emerald-300 space-y-1">
                {output.map((line, i) => (
                  <div key={i} className={line.startsWith('Error:') ? 'text-rose-400' : undefined}>
                    &gt; {line}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
