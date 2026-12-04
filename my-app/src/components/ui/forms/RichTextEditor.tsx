"use client";

import type { JSONContent } from "@tiptap/core";
import { Highlight } from "@tiptap/extension-highlight";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyleKit } from "@tiptap/extension-text-style";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { type ControlA11y, Field, type FieldProps } from "./Field";
import { RichTextContent } from "./RichTextContent";
import { RichTextToolbar, SAFE_HREF } from "./RichTextToolbar";
import { CodeBox } from "./richTextCodeBox";
import { noteFontVariables } from "./richTextFonts";

const extensions = (placeholder: string) => [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    codeBlock: false,
    link: {
      openOnClick: false,
      defaultProtocol: "https",
      isAllowedUri: (url) => SAFE_HREF.test(url),
    },
    code: { HTMLAttributes: { spellcheck: "false" } },
  }),
  CodeBox.configure({ HTMLAttributes: { spellcheck: "false" } }),
  TableKit.configure({ table: { resizable: false } }),
  TaskList,
  TaskItem.configure({ nested: true }),
  TextStyleKit.configure({ backgroundColor: false, lineHeight: false }),
  Highlight.configure({ multicolor: true }),
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  Placeholder.configure({ placeholder }),
];

const Surface = styled.div`
  display: grid;
  min-width: 0;
  background: ${theme.color.surface};

  &[aria-invalid="true"] {
    padding-left: 0.75rem;
    border-left: ${theme.border} solid ${theme.color.pink};
  }
`;

type EditorBoxProps = {
  a11y: ControlA11y;
  content?: JSONContent;
  onChange?: (content: JSONContent) => void;
  placeholder: string;
  editable: boolean;
};

function EditorBox({ a11y, content, onChange, placeholder, editable }: EditorBoxProps) {
  const editor = useEditor({
    extensions: extensions(placeholder),
    content,
    editable,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": a11y["aria-labelledby"] ?? "",
        ...(a11y["aria-describedby"] && {
          "aria-describedby": a11y["aria-describedby"],
        }),
        ...(a11y["aria-invalid"] && { "aria-invalid": "true" }),
        ...(!editable && { "aria-readonly": "true" }),
      },
    },
    onUpdate: ({ editor: e }) => onChange?.(e.getJSON()),
  });

  return (
    <Surface id={a11y.id} aria-invalid={a11y["aria-invalid"]} className={noteFontVariables}>
      {editor && editable && <RichTextToolbar editor={editor} />}
      <RichTextContent>
        <EditorContent editor={editor} />
      </RichTextContent>
    </Surface>
  );
}

type RichTextEditorProps = FieldProps & {
  content?: JSONContent;
  onChange?: (content: JSONContent) => void;
  placeholder?: string;
  editable?: boolean;
};

export function RichTextEditor({
  label,
  hint,
  error,
  id,
  content,
  onChange,
  placeholder = "Start writing…",
  editable = true,
}: RichTextEditorProps) {
  return (
    <Field label={label} hint={hint} error={error} id={id} group>
      {(a11y) => (
        <EditorBox a11y={a11y} content={content} onChange={onChange} placeholder={placeholder} editable={editable} />
      )}
    </Field>
  );
}
