import { BadRequestException } from '@nestjs/common';
import { type JSONContent, generateText, getSchema } from '@tiptap/core';
import { CodeBlock } from '@tiptap/extension-code-block';
import { Highlight } from '@tiptap/extension-highlight';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import { TableKit } from '@tiptap/extension-table';
import { TextAlign } from '@tiptap/extension-text-align';
import { TextStyleKit } from '@tiptap/extension-text-style';
import { Node } from '@tiptap/pm/model';
import StarterKit from '@tiptap/starter-kit';
import { NOTE_STYLES, NOTES } from '../../../common/constants.js';

export type NoteContent = JSONContent;

const CodeBox = CodeBlock.extend({
  marks: 'textStyle',
  addAttributes() {
    return { ...this.parent?.(), background: { default: null }, color: { default: null } };
  },
});

const EXTENSIONS = [
  StarterKit.configure({ codeBlock: false }),
  CodeBox,
  TableKit,
  TaskList,
  TaskItem,
  TextStyleKit.configure({ backgroundColor: false, lineHeight: false }),
  Highlight.configure({ multicolor: true }),
  TextAlign.configure({ types: ['heading', 'paragraph'], alignments: [...NOTE_STYLES.aligns] }),
];
const schema = getSchema(EXTENSIONS);

type RawNode = {
  type?: unknown;
  attrs?: Record<string, unknown>;
  marks?: { type?: unknown; attrs?: Record<string, unknown> }[];
  content?: unknown;
};

const toHex = (value: string) => {
  const rgb = /^rgb\((\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\)$/i.exec(value);
  return rgb
    ? `#${rgb
        .slice(1)
        .map((n) => Number(n).toString(16).padStart(2, '0'))
        .join('')}`
    : value.toLowerCase();
};
const allowed = (value: unknown, list: readonly string[], normalize = (v: string) => v) => {
  const v = typeof value === 'string' ? normalize(value.trim()) : null;
  return v !== null && list.includes(v) ? v : null;
};
const anyHex = (value: unknown) => {
  const v = typeof value === 'string' ? toHex(value.trim()) : null;
  return v !== null && /^#[0-9a-f]{6}$/.test(v) ? v : null;
};

function keepOwnStyles(node: RawNode, inCode = false) {
  if (typeof node !== 'object' || node === null) return;
  const code = inCode || node.type === 'codeBlock';
  if (node.type === 'codeBlock' && node.attrs) {
    node.attrs.background = anyHex(node.attrs.background);
    node.attrs.color = anyHex(node.attrs.color);
  }
  if (Array.isArray(node.marks)) {
    for (const mark of node.marks) {
      if (mark?.type === 'textStyle' && mark.attrs) {
        mark.attrs = {
          color: code ? anyHex(mark.attrs.color) : allowed(mark.attrs.color, NOTE_STYLES.colors, toHex),
          fontFamily: allowed(mark.attrs.fontFamily, NOTE_STYLES.fonts),
          fontSize: allowed(mark.attrs.fontSize, NOTE_STYLES.sizes),
        };
      }
      if (mark?.type === 'highlight' && mark.attrs)
        mark.attrs = { color: allowed(mark.attrs.color, NOTE_STYLES.highlights, toHex) };
    }
  }
  if (node.attrs && 'textAlign' in node.attrs) node.attrs.textAlign = allowed(node.attrs.textAlign, NOTE_STYLES.aligns);
  if (Array.isArray(node.content)) for (const child of node.content) keepOwnStyles(child as RawNode, code);
}

export const EMPTY_NOTE: NoteContent = { type: 'doc', content: [{ type: 'paragraph' }] };

const SAFE_HREF = /^(https?:\/\/|mailto:)/i;
const LANGUAGE = /^[a-z0-9+#-]{1,30}$/;

const contentError = (message: string) =>
  new BadRequestException({ statusCode: 400, error: 'Bad Request', message: { content: [message] } });

export function cleanContent(raw: unknown): { content: NoteContent; text: string } {
  if (Buffer.byteLength(JSON.stringify(raw ?? null)) > NOTES.contentMaxKB * 1024) {
    throw contentError(`This note is too long (over ${NOTES.contentMaxKB} KB). Split it into two notes.`);
  }
  let doc: Node;
  try {
    keepOwnStyles(raw as RawNode);
    doc = Node.fromJSON(schema, raw);
    doc.check();
  } catch {
    throw contentError("This note couldn't be saved. Refresh the page and try again.");
  }
  if (doc.type.name !== 'doc') throw contentError("This note couldn't be saved. Refresh the page and try again.");
  doc.descendants((node) => {
    for (const mark of node.marks) {
      if (mark.type.name === 'link' && !SAFE_HREF.test(String(mark.attrs.href ?? ''))) {
        throw contentError('Links must start with http://, https:// or mailto:.');
      }
    }
    const language = node.type.name === 'codeBlock' ? node.attrs.language : null;
    if (language !== null && !LANGUAGE.test(String(language))) {
      throw contentError("This note couldn't be saved. Refresh the page and try again.");
    }
  });
  const content = doc.toJSON() as NoteContent;
  const text = generateText(content, EXTENSIONS)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return { content, text };
}
