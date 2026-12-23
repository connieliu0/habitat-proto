/*
 * Review overlay prototype (TypeScript).
 * Turns on only when the URL has ?review=1 (stays on for the tab session).
 * Reviewers click "Comment" or "Edit text", click an element, then "Done" (or Esc), then "Download JSON".
 *
 * Use as an import:   import './review-overlay';
 * Or build a file:    npx tsc review-overlay.ts --target es2017 --lib dom,es2017 --outDir dist
 */

import { getVariant, isSwitcherShown, setVariant, variants, type Variant } from '@/lib/variant';

type Mode = 'comment' | 'edit' | null;

interface BaseNote {
  id: string;
  page: string;
  url: string;
  /** Which prototype version was showing when the note was made. */
  variant: Variant;
  selector: string;
  originalText: string;
  htmlSnippet: string;
  createdAt: string;
}
interface CommentNote extends BaseNote { type: 'comment'; comment: string; }
interface TextEditNote extends BaseNote { type: 'text_edit'; newText: string; }
type Note = CommentNote | TextEditNote;
type NoteExtra = Pick<CommentNote, 'type' | 'comment'> | Pick<TextEditNote, 'type' | 'newText'>;

export interface ReviewExport {
  site: string;
  exportedAt: string;
  notes: Note[];
}

(function () {
  const params = new URLSearchParams(location.search);
  if (params.get('review') === '1') sessionStorage.setItem('ro-on', '1');
  if (params.get('review') === '0') sessionStorage.removeItem('ro-on');
  if (sessionStorage.getItem('ro-on') !== '1') return;

  const KEY = 'ro-notes';
  let notes: Note[] = JSON.parse(localStorage.getItem(KEY) || '[]');
  let mode: Mode = null;
  let hovered: HTMLElement | null = null;
  let pop: HTMLDivElement | null = null;

  const save = (): void => { localStorage.setItem(KEY, JSON.stringify(notes)); render(); };

  // ---------- anchoring ----------
  function selectorFor(start: Element): string {
    if (start.id) return '#' + CSS.escape(start.id);
    const parts: string[] = [];
    let el: Element | null = start;
    while (el && el !== document.body) {
      if (el.id) { parts.unshift('#' + CSS.escape(el.id)); break; }
      let i = 1;
      let sib = el.previousElementSibling;
      while (sib) { if (sib.tagName === el.tagName) i++; sib = sib.previousElementSibling; }
      parts.unshift(`${el.tagName.toLowerCase()}:nth-of-type(${i})`);
      el = el.parentElement;
    }
    if (parts[0] && !parts[0].startsWith('#')) parts.unshift('body');
    return parts.join(' > ');
  }
  function snippet(el: Element): string {
    const h = el.outerHTML.replace(/\s+/g, ' ');
    return h.length > 400 ? h.slice(0, 400) + '…' : h;
  }
  const textOf = (el: HTMLElement): string => (el.innerText || '').trim().slice(0, 500);

  // ---------- styles ----------
  const css = document.createElement('style');
  css.textContent = `
    #ro-bar{position:fixed;right:16px;bottom:16px;z-index:2147483647;display:flex;flex-direction:column;gap:6px;
      background:#111;color:#fff;padding:8px;border-radius:10px;font:13px system-ui,sans-serif;line-height:16px;box-shadow:0 4px 16px rgba(0,0,0,.3)}
    #ro-bar .ro-row{display:flex;gap:6px}
    #ro-bar button{all:unset;box-sizing:border-box;cursor:pointer;padding:6px 10px;border-radius:6px;background:#333;text-align:center;white-space:nowrap}
    #ro-bar .ro-grow{flex:1}
    #ro-bar button.on{background:#2f6fed}
    #ro-bar,#ro-pop{pointer-events:auto}
    #ro-bar .ro-seg{gap:2px;padding:2px;border-radius:8px;background:#000}
    #ro-bar .ro-seg button{flex:1;background:transparent;padding:4px 8px}
    #ro-bar .ro-seg button.on{background:#fff;color:#111}
    .ro-hover{outline:2px dashed #2f6fed!important;outline-offset:2px!important;cursor:crosshair!important}
    .ro-marked{outline:2px solid #f5a623!important;outline-offset:2px!important}
    .ro-editing{outline:2px solid #22a06b!important;outline-offset:2px!important}
    #ro-pop{position:absolute;z-index:2147483647;background:#fff;color:#111;border:1px solid #e5e5e5;border-radius:8px;
      padding:14px;width:280px;font:13px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.2)}
    #ro-pop textarea{width:100%;height:70px;box-sizing:border-box;font:inherit;padding:8px;border:1px solid #e5e5e5;border-radius:6px;outline:none;resize:none}
    #ro-pop textarea:focus{border-color:#ccc}
    #ro-pop div{display:flex;gap:6px;justify-content:flex-end;margin-top:10px}
    #ro-pop button{font:inherit;padding:4px 10px;cursor:pointer}`;
  document.head.appendChild(css);

  // ---------- toolbar ----------
  const bar = document.createElement('div');
  bar.id = 'ro-bar';
  // Annotating shows Done; once you're out of annotating it becomes Download JSON.
  bar.innerHTML =
    '<div class="ro-row ro-seg" role="group" aria-label="Prototype version">' +
    variants.map((v) => `<button data-v="${v.value}">${v.label}</button>`).join('') +
    '</div>' +
    '<div class="ro-row">' +
    '<button class="ro-grow" data-a="comment">Comment</button>' +
    '<button class="ro-grow" data-a="edit">Edit text</button>' +
    '<button data-a="clear">Clear</button>' +
    '</div>' +
    '<div class="ro-row">' +
    '<button class="ro-grow" data-a="done">Done</button>' +
    '<button class="ro-grow" data-a="download">Download JSON</button>' +
    '<button class="ro-grow" data-a="copy">Copy</button>' +
    '</div>';
  document.body.appendChild(bar);
  const downloadBtn = bar.querySelector<HTMLButtonElement>('[data-a=download]')!;
  const copyBtn = bar.querySelector<HTMLButtonElement>('[data-a=copy]')!;

  /** Leaves annotating mode. Notes are kept. */
  function exitMode(): void {
    if (document.activeElement instanceof HTMLElement && document.activeElement.isContentEditable) document.activeElement.blur();
    hovered?.classList.remove('ro-hover');
    hovered = null;
    mode = null;
    closePop();
    render();
  }

  bar.addEventListener('click', (e) => {
    const v = (e.target as HTMLElement).getAttribute('data-v') as Variant | null;
    if (v) setVariant(v);
    const a = (e.target as HTMLElement).getAttribute('data-a');
    if (a === 'comment' || a === 'edit') { mode = mode === a ? null : a; closePop(); render(); }
    if (a === 'done') exitMode();
    if (a === 'download') download();
    if (a === 'copy') void copy();
    if (a === 'clear' && confirm('Delete all notes on this site?')) { notes = []; save(); }
  });

  // Esc leaves annotating mode, ahead of anything else (like a dialog) that would close on Esc.
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !mode) return;
    e.stopPropagation();
    e.preventDefault();
    exitMode();
  }, true);

  function render(): void {
    bar.querySelectorAll<HTMLButtonElement>('[data-a=comment],[data-a=edit]').forEach((b) => {
      b.classList.toggle('on', b.getAttribute('data-a') === mode);
    });
    // The version switcher only matters while the agent scope dialog is open.
    bar.querySelector<HTMLElement>('.ro-seg')!.style.display = isSwitcherShown() ? '' : 'none';
    bar.querySelector<HTMLElement>('[data-a=done]')!.style.display = mode ? '' : 'none';
    downloadBtn.style.display = mode ? 'none' : '';
    copyBtn.style.display = mode ? 'none' : '';
    copyBtn.textContent = 'Copy';
    downloadBtn.textContent = 'Download JSON';
    downloadBtn.title = `${notes.length} note${notes.length === 1 ? '' : 's'}`;
    bar.querySelectorAll<HTMLButtonElement>('[data-v]').forEach((b) => {
      b.classList.toggle('on', b.getAttribute('data-v') === getVariant());
    });
    document.querySelectorAll('.ro-marked').forEach((el) => el.classList.remove('ro-marked'));
    for (const n of notes) {
      if (n.page !== location.pathname) continue;
      try { document.querySelector(n.selector)?.classList.add('ro-marked'); } catch { /* bad selector */ }
    }
  }

  function exportJson(exportedAt: string): string {
    const data: ReviewExport = { site: location.origin, exportedAt, notes };
    return JSON.stringify(data, null, 2);
  }

  async function copy(): Promise<void> {
    const text = exportJson(new Date().toISOString());
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for insecure contexts / denied permission.
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    copyBtn.textContent = 'Copied';
    setTimeout(render, 1500);
  }

  function download(): void {
    const exportedAt = new Date().toISOString();
    const url = URL.createObjectURL(new Blob([exportJson(exportedAt)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `review-notes-${exportedAt.slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Revoking right away cancels the download in some browsers.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    downloadBtn.textContent = `Downloaded ${notes.length} note${notes.length === 1 ? '' : 's'}`;
    setTimeout(render, 1500);
  }

  // ---------- picking elements ----------
  const inUI = (el: HTMLElement): boolean => !!el.closest('#ro-bar, #ro-pop');

  document.addEventListener('mouseover', (e) => {
    const t = e.target as HTMLElement;
    if (!mode || inUI(t) || t.isContentEditable) return;
    hovered?.classList.remove('ro-hover');
    hovered = t;
    hovered.classList.add('ro-hover');
  }, true);
  document.addEventListener('mouseout', () => {
    hovered?.classList.remove('ro-hover');
    hovered = null;
  }, true);

  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (!mode || inUI(t) || t.isContentEditable) return;
    e.preventDefault();
    e.stopPropagation();
    t.classList.remove('ro-hover');
    if (mode === 'comment') openComment(t);
    else startEdit(t);
  }, true);

  // ---------- comment ----------
  function closePop(): void { pop?.remove(); pop = null; }
  function openComment(el: HTMLElement): void {
    closePop();
    const r = el.getBoundingClientRect();
    const p = document.createElement('div');
    p.id = 'ro-pop';
    p.style.top = `${window.scrollY + r.bottom + 6}px`;
    p.style.left = `${Math.max(8, window.scrollX + r.left)}px`;
    p.innerHTML = '<textarea placeholder="What should change?"></textarea>' +
      '<div><button data-x="cancel">Cancel</button><button data-x="save">Save</button></div>';
    document.body.appendChild(p);
    pop = p;
    const ta = p.querySelector('textarea')!;
    ta.focus();
    p.addEventListener('click', (e) => {
      const x = (e.target as HTMLElement).getAttribute('data-x');
      if (x === 'cancel') closePop();
      if (x === 'save' && ta.value.trim()) {
        add(el, { type: 'comment', comment: ta.value.trim() });
        closePop();
      }
    });
  }

  // ---------- inline text edit ----------
  function startEdit(el: HTMLElement): void {
    const original = textOf(el);
    const originalHTML = snippet(el);
    const selector = selectorFor(el);
    el.contentEditable = 'true';
    el.classList.add('ro-editing');
    el.focus();
    const onKey = (ev: KeyboardEvent): void => { if (ev.key === 'Escape') el.blur(); };
    const done = (): void => {
      el.removeEventListener('blur', done);
      el.removeEventListener('keydown', onKey);
      el.contentEditable = 'false';
      el.classList.remove('ro-editing');
      const now = textOf(el);
      if (now !== original) {
        notes.push(makeNote(selector, original, originalHTML, { type: 'text_edit', newText: now }));
        save();
      }
    };
    el.addEventListener('blur', done);
    el.addEventListener('keydown', onKey);
  }

  // ---------- note shape ----------
  function makeNote(selector: string, original: string, html: string, extra: NoteExtra): Note {
    const base: BaseNote = {
      id: Date.now().toString(36),
      page: location.pathname,
      variant: getVariant(),
      url: location.href.replace(/([?&])review=1&?/, '$1').replace(/[?&]$/, ''),
      selector,
      originalText: original,
      htmlSnippet: html,
      createdAt: new Date().toISOString(),
    };
    return { ...base, ...extra } as Note;
  }
  function add(el: HTMLElement, extra: NoteExtra): void {
    notes.push(makeNote(selectorFor(el), textOf(el), snippet(el), extra));
    save();
  }

  window.addEventListener('ro-variant', render);
  render();
})();
