import { LONG_TEXT_MAX, NOTE_SUMMARY, NOTES } from '../../../common/constants.js';
import { type NoteContent, cleanContent } from './note-content.js';

export type SummaryTopic = { title: string; content: NoteContent };
export type Summary = { title: string; overview: string; topics: SummaryTopic[] };

type Block = { type?: unknown; text?: unknown; items?: unknown; rows?: unknown };

const MAX_BLOCKS = 40;
const MAX_COLUMNS = 6;

const str = (value: unknown, max = LONG_TEXT_MAX) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const strings = (value: unknown) => (Array.isArray(value) ? value.map((v) => str(v)).filter(Boolean) : []);

function inline(text: string) {
  return text
    .split(/\*\*(.+?)\*\*/g)
    .map((part, i) => ({ part: part.replaceAll('**', ''), bold: i % 2 === 1 }))
    .filter(({ part }) => part)
    .map(({ part, bold }) => ({ type: 'text', text: part, ...(bold && { marks: [{ type: 'bold' }] }) }));
}

const paragraph = (text: string) => {
  const content = inline(text);
  return content.length ? { type: 'paragraph', content } : { type: 'paragraph' };
};
const list = (type: string, items: string[]) => ({
  type,
  content: items.map((item) => ({ type: 'listItem', content: [paragraph(item)] })),
});

function table(rows: string[][]) {
  const width = Math.min(MAX_COLUMNS, Math.max(...rows.map((r) => r.length)));
  return {
    type: 'table',
    content: rows.map((row, r) => ({
      type: 'tableRow',
      content: Array.from({ length: width }, (_, c) => ({
        type: r === 0 ? 'tableHeader' : 'tableCell',
        content: [paragraph(row[c] ?? '')],
      })),
    })),
  };
}

function toNode(block: Block) {
  const text = str(block.text);
  const items = strings(block.items);
  const rows = Array.isArray(block.rows)
    ? block.rows.map((row) => (Array.isArray(row) ? row.map((c) => str(c)) : [])).filter((r) => r.some(Boolean))
    : [];
  switch (block.type) {
    case 'heading': {
      const content = inline(text);
      return content.length ? { type: 'heading', attrs: { level: 3 }, content } : null;
    }
    case 'paragraph':
      return text ? paragraph(text) : null;
    case 'bullets':
      return items.length ? list('bulletList', items) : null;
    case 'numbered':
      return items.length ? list('orderedList', items) : null;
    case 'table':
      return rows.length >= 2 ? table(rows) : null;
    default:
      return null;
  }
}

function topicContent(blocks: unknown): NoteContent | null {
  const nodes = (Array.isArray(blocks) ? blocks : [])
    .slice(0, MAX_BLOCKS)
    .map((b) => toNode((b ?? {}) as Block))
    .filter((n) => n !== null);
  if (!nodes.length) return null;
  try {
    return cleanContent({ type: 'doc', content: nodes }).content;
  } catch {
    return null;
  }
}

export function toSummary(raw: unknown): Summary | null {
  const r = (raw ?? {}) as { title?: unknown; overview?: unknown; topics?: unknown };
  const topics = (Array.isArray(r.topics) ? r.topics : [])
    .slice(0, NOTE_SUMMARY.maxTopics)
    .map((t) => {
      const topic = (t ?? {}) as { title?: unknown; blocks?: unknown };
      const content = topicContent(topic.blocks);
      return content && { title: str(topic.title, NOTES.titleMax) || 'Untitled topic', content };
    })
    .filter((t) => t !== null);
  if (!topics.length) return null;
  return {
    title: str(r.title, NOTES.titleMax) || 'Notes',
    overview: str(r.overview, NOTE_SUMMARY.overviewMax),
    topics,
  };
}

export function overviewContent(overview: string | undefined, titles: string[]): NoteContent {
  return {
    type: 'doc',
    content: [
      ...(overview ? [paragraph(overview)] : []),
      { type: 'heading', attrs: { level: 3 }, content: inline('Topics') },
      list('bulletList', titles),
    ],
  };
}
