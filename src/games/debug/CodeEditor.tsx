import { useMemo, useRef, type KeyboardEvent } from 'react';
import type { Lang } from './programs';

const KEYWORDS = new Set([
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue', 'return',
  'goto', 'try', 'catch', 'finally', 'throw', 'throws', 'class', 'interface', 'enum', 'extends',
  'implements', 'new', 'delete', 'using', 'namespace', 'template', 'typename', 'public', 'private',
  'protected', 'static', 'final', 'const', 'constexpr', 'inline', 'virtual', 'override', 'this',
  'super', 'import', 'package', 'instanceof', 'sizeof', 'typedef', 'struct', 'union', 'volatile',
  'extern', 'register', 'synchronized', 'abstract', 'assert', 'boolean', 'bool', 'true', 'false',
  'null', 'nullptr', 'NULL', 'void', 'int', 'long', 'short', 'char', 'float', 'double', 'unsigned',
  'signed', 'auto', 'byte', 'var', 'String', 'vector', 'map', 'set', 'unordered_map', 'deque',
  'queue', 'stack', 'priority_queue', 'pair', 'list', 'ArrayList', 'HashMap', 'HashSet', 'Scanner',
]);

const TYPES = new Set([
  'int', 'long', 'short', 'char', 'float', 'double', 'void', 'bool', 'boolean', 'byte', 'size_t',
  'unsigned', 'signed', 'auto', 'String', 'Node', 'Block', 'vector', 'string', 'deque', 'queue',
  'stack', 'unordered_map', 'map', 'set', 'PriorityQueue', 'HashMap', 'HashSet', 'ArrayList',
  'Scanner', 'Queue', 'ArrayDeque', 'Integer', 'Long', 'Character', 'Math', 'Arrays',
]);

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function highlight(code: string): string {
  const re =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(^[ \t]*#[ \t]*[A-Za-z_]+)|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_]\w*)\b/gm;
  let out = '';
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    out += escapeHtml(code.slice(last, m.index));
    const tok = m[0];
    let cls = '';
    if (m[1]) cls = 'tok-comment';
    else if (m[2]) cls = 'tok-string';
    else if (m[3]) cls = 'tok-pre';
    else if (m[4]) cls = 'tok-number';
    else if (m[5]) {
      const word = m[5];
      if (KEYWORDS.has(word)) cls = TYPES.has(word) ? 'tok-type' : 'tok-keyword';
      else if (code[m.index + tok.length] === '(') cls = 'tok-fn';
    }
    out += cls ? `<span class="${cls}">${escapeHtml(tok)}</span>` : escapeHtml(tok);
    last = m.index + tok.length;
  }
  out += escapeHtml(code.slice(last));
  return out;
}

export default function CodeEditor(props: {
  value: string;
  onChange: (value: string) => void;
  language: Lang;
  onRun?: () => void;
}) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const lines = useMemo(() => props.value.split('\n'), [props.value]);
  const html = useMemo(() => highlight(props.value), [props.value]);

  const syncScroll = () => {
    const ta = taRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = taRef.current;
    if (!ta) return;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      props.onRun?.();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const indent = '    ';
      const next = props.value.slice(0, start) + indent + props.value.slice(end);
      props.onChange(next);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + indent.length;
      });
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const before = props.value.slice(0, start);
      const lineStart = before.lastIndexOf('\n') + 1;
      const currentLine = before.slice(lineStart);
      const indentMatch = currentLine.match(/^[ \t]*/);
      let indent = indentMatch ? indentMatch[0] : '';
      const trimmed = currentLine.trimEnd();
      if (trimmed.endsWith('{')) indent += '    ';
      const insert = '\n' + indent;
      const next = before + insert + props.value.slice(end);
      props.onChange(next);
      const caret = start + insert.length;
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = caret;
      });
    }
  };

  return (
    <div className="cap-editor">
      <div ref={gutterRef} className="cap-editor-gutter" aria-hidden>
        {lines.map((_, i) => <div key={i}>{i + 1}</div>)}
      </div>
      <div className="cap-editor-code">
        <pre ref={preRef} className="cap-editor-pre" aria-hidden dangerouslySetInnerHTML={{ __html: html + '\n' }} />
        <textarea
          ref={taRef}
          className="cap-editor-ta"
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          onScroll={syncScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          aria-label="Code editor"
        />
      </div>
    </div>
  );
}
