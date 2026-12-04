import type { JSONContent } from "@tiptap/core";
import type { Metadata } from "next";
import { RichTextEditor } from "@/components/ui/forms/RichTextEditor";
import { Category, Demo, DemoColumn, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Rich text editor",
};

const text = (t: string, marks?: JSONContent["marks"]): JSONContent => ({
  type: "text",
  text: t,
  marks,
});
const para = (...content: JSONContent[]): JSONContent => ({
  type: "paragraph",
  content,
});
const cell = (type: "tableHeader" | "tableCell", t: string): JSONContent => ({
  type,
  content: [para(text(t))],
});

const SAMPLE: JSONContent = {
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 2 }, content: [text("Photosynthesis")] },
    para(
      text("Plants make their own food from "),
      text("light", [{ type: "bold" }]),
      text(", water and carbon dioxide. "),
      text("Read more", [
        {
          type: "link",
          attrs: { href: "https://en.wikipedia.org/wiki/Photosynthesis" },
        },
      ]),
    ),
    {
      type: "table",
      content: [
        {
          type: "tableRow",
          content: [cell("tableHeader", "Term"), cell("tableHeader", "Meaning")],
        },
        {
          type: "tableRow",
          content: [cell("tableCell", "Chlorophyll"), cell("tableCell", "Green pigment that catches light")],
        },
        {
          type: "tableRow",
          content: [cell("tableCell", "Stomata"), cell("tableCell", "Tiny holes that let gases in and out")],
        },
      ],
    },
    {
      type: "codeBlock",
      attrs: { language: "python" },
      content: [
        text(
          'def glucose(light, water, co2):\n    # 6CO2 + 6H2O -> C6H12O6 + 6O2\n    return "sugar" if light else None',
        ),
      ],
    },
    {
      type: "taskList",
      content: [
        {
          type: "taskItem",
          attrs: { checked: true },
          content: [para(text("Read chapter 3"))],
        },
        {
          type: "taskItem",
          attrs: { checked: false },
          content: [para(text("Make flashcards"))],
        },
      ],
    },
  ],
};

export default function RichTextEditorPage() {
  return (
    <Section>
      <h2>Rich text editor</h2>
      <Intro>
        <code>src/components/ui/forms/RichTextEditor.tsx</code> (client, Tiptap v3; pieces: <code>RichTextToolbar</code>
        , <code>RichTextContent</code>, <code>richTextFonts</code>). The notes editor, Word's tools in a Notion look:
        text style, <strong>font + size</strong>, bold/italic/underline/strike, <strong>text colour + highlight</strong>
        , align, lists, checklists, quotes, links, a <strong>code box</strong> (pasted code keeps the colours and
        background it had where it was copied, e.g. VS Code; no language picker) and <strong>tables</strong> (cursor in
        one: the Table button opens a menu to add / delete rows and columns). No border: the note is part of the page.{" "}
        <code>content</code> = starting JSON, <code>onChange</code> = new JSON on every edit. The server re-checks the
        same schema and keeps only <code>NOTE_STYLES</code> values (
        <code>back-end/src/modules/notes/services/note-content.ts</code>
        ).
      </Intro>

      <Category>Editable</Category>
      <DemoColumn>
        <Demo>
          <RichTextEditor label="Your note" content={SAMPLE} />
        </Demo>
        <Demo>
          <RichTextEditor label="Empty note" hint="Paste code into a code block to keep its spacing." />
        </Demo>
      </DemoColumn>

      <Category>States</Category>
      <DemoColumn>
        <Demo>
          <RichTextEditor label="Read only" content={SAMPLE} editable={false} />
        </Demo>
        <Demo>
          <RichTextEditor label="With an error" error="This note couldn't be saved. Try again." />
        </Demo>
      </DemoColumn>
    </Section>
  );
}
