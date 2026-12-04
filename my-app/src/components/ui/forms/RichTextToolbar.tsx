import { type Editor, useEditorState } from "@tiptap/react";
import { type CSSProperties, useId } from "react";
import styled from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { NOTE_STYLES } from "@/lib/constants";
import { theme } from "@/lib/theme";

export const SAFE_HREF = /^(https?:\/\/|mailto:)/i;

const Bar = styled.div`
  position: sticky;
  top: 0;
  z-index: 1;
  display: grid;
  border-bottom: 1px solid ${theme.color.border};
  background: ${theme.color.surface};
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 0.125rem;
  padding: 0.25rem 0.5rem;
  overflow-x: auto;

  @media (min-width: 64rem) {
    flex-wrap: wrap;
    overflow-x: visible;
  }

`;

const Divider = styled.span`
  flex: none;
  width: 1px;
  height: 1.5rem;
  margin: 0 0.25rem;
  background: ${theme.color.border};
`;

const TableGrid = styled.div`
  display: grid;
  gap: 0.25rem 0.5rem;

  @media (min-width: 30rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  > :last-child {
    grid-column: 1 / -1;
    padding-top: 0.25rem;
    border-top: 1px solid ${theme.color.border};
  }
`;

const MenuItem = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  min-height: 2.75rem;
  padding: 0 0.75rem 0 0.5rem;
  border: 0;
  border-radius: 0.375rem;
  background: transparent;
  color: ${theme.color.ink};
  font-family: inherit;
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.semibold};
  text-align: left;
  white-space: nowrap;
  cursor: pointer;

  > span:first-child {
    color: ${theme.color.muted};
  }

  &:hover {
    background: ${theme.color.surfaceAlt};
  }

  &[data-danger],
  &[data-danger] > span:first-child {
    color: ${theme.color.pinkDark};
  }

  &[data-danger]:hover {
    background: ${theme.color.pinkTint};
  }

  &:focus-visible {
    outline: 2px solid ${theme.color.blueDark};
    outline-offset: -2px;
  }
`;

const ContextLabel = styled.span`
  flex: none;
  padding: 0 0.5rem;
  color: ${theme.color.muted};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.bold};
`;

const Tool = styled.button`
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  min-width: 2.75rem;
  height: 2.75rem;
  padding: 0 0.5rem;
  border: 0;
  border-radius: 0.375rem;
  background: transparent;
  color: ${theme.color.ink};
  font-family: inherit;
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.semibold};
  white-space: nowrap;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${theme.color.surfaceAlt};
  }

  &[aria-pressed="true"] {
    background: ${theme.color.blueTint};
    color: ${theme.color.blueDark};
  }

  &:disabled {
    color: ${theme.color.disabled};
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid ${theme.color.blueDark};
    outline-offset: -2px;
  }
`;

const ToolSelect = styled.select`
  flex: none;
  height: 2.75rem;
  padding: 0 0.25rem;
  border: 0;
  border-radius: 0.375rem;
  background: transparent;
  color: ${theme.color.ink};
  font-family: inherit;
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.semibold};
  cursor: pointer;

  &:hover {
    background: ${theme.color.surfaceAlt};
  }

  &:focus-visible {
    outline: 2px solid ${theme.color.blueDark};
    outline-offset: -2px;
  }
`;

const Menu = styled.div`
  width: max-content;
  padding: 0.5rem;
  border: 1px solid ${theme.color.border};
  border-radius: 0.5rem;
  background: ${theme.color.surface};
  box-shadow: 0 0.5rem 1.5rem color-mix(in srgb, ${theme.color.ink} 18%, transparent);
  color: ${theme.color.ink};

  @supports (position-area: bottom) {
    inset: auto;
    margin: 0.25rem 0;
    position-area: bottom span-right;
    position-try-fallbacks: flip-block, flip-inline;
  }
`;

const Swatches = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 2.75rem);
  gap: 0.25rem;
  margin-top: 0.25rem;
`;

const Swatch = styled.button`
  display: grid;
  place-items: center;
  height: 2.75rem;
  border: 1px solid ${theme.color.border};
  border-radius: 0.375rem;
  background: var(--fill, ${theme.color.surface});
  color: var(--text, ${theme.color.ink});
  font-family: inherit;
  font-weight: ${theme.weight.bold};
  cursor: pointer;

  &[aria-pressed="true"] {
    outline: 2px solid ${theme.color.blueDark};
    outline-offset: 1px;
  }

  &:focus-visible {
    outline: 2px solid ${theme.color.blueDark};
  }
`;

const ColorBar = styled.span`
  width: 1.25rem;
  height: 0.25rem;
  margin-top: -0.25rem;
  border-radius: 1px;
  background: var(--bar);
`;

const ToolInner = styled.span`
  display: grid;
  justify-items: center;
`;

const keepSelection = (e: { preventDefault: () => void }) => e.preventDefault();

type ToolProps = {
  label: string;
  icon?: IconName;
  text?: string;
  active?: boolean;
  disabled?: boolean;
  run: () => void;
};

function ToolButton({ label, icon, text, active, disabled, run }: ToolProps) {
  return (
    <Tool
      type="button"
      aria-label={text ? undefined : label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={keepSelection}
      onClick={run}
    >
      {icon && <Icon name={icon} size="sm" />}
      {text}
    </Tool>
  );
}

type ColorMenuProps = {
  label: string;
  icon: IconName;
  current: string | null;
  colors: readonly (readonly [string, string])[];
  kind: "text" | "highlight";
  onPick: (color: string | null) => void;
};

function ColorMenu({ label, icon, current, colors, kind, onPick }: ColorMenuProps) {
  const id = useId();
  const anchor = `--color-menu-${id.replace(/[^\w-]/g, "")}`;
  const swatchStyle = (color: string | null) =>
    ({ [kind === "text" ? "--text" : "--fill"]: color ?? undefined }) as CSSProperties;
  const pick = (color: string | null, name: string) => (
    <Swatch
      key={name}
      type="button"
      aria-label={`${name} ${kind === "text" ? "text" : "highlight"}`}
      title={name}
      aria-pressed={current === color}
      style={swatchStyle(color)}
      popoverTarget={id}
      popoverTargetAction="hide"
      onMouseDown={keepSelection}
      onClick={() => onPick(color)}
    >
      {kind === "text" ? "A" : color === null ? <Icon name="format_clear" size="sm" /> : ""}
    </Swatch>
  );
  return (
    <>
      <Tool
        type="button"
        aria-label={label}
        title={label}
        popoverTarget={id}
        onMouseDown={keepSelection}
        style={{ anchorName: anchor } as CSSProperties}
      >
        <ToolInner>
          <Icon name={icon} size="sm" />
          <ColorBar
            style={
              {
                "--bar": current ?? (kind === "text" ? theme.color.ink : "transparent"),
              } as CSSProperties
            }
          />
        </ToolInner>
      </Tool>
      <Menu id={id} popover="auto" style={{ positionAnchor: anchor } as CSSProperties}>
        <ContextLabel>{label}</ContextLabel>
        <Swatches>
          {pick(null, kind === "text" ? "Default" : "No")}
          {colors.map(([color, name]) => pick(color, name))}
        </Swatches>
      </Menu>
    </>
  );
}

type TableAction = readonly [
  label: string,
  icon: IconName,
  run: (c: ReturnType<Editor["chain"]>) => ReturnType<Editor["chain"]>,
];

const TABLE_GROUPS: readonly (readonly [string, readonly TableAction[]])[] = [
  [
    "Rows",
    [
      ["Add row above", "add_row_above", (c) => c.addRowBefore()],
      ["Add row below", "add_row_below", (c) => c.addRowAfter()],
      ["Delete row", "remove", (c) => c.deleteRow()],
    ],
  ],
  [
    "Columns",
    [
      ["Add column left", "add_column_left", (c) => c.addColumnBefore()],
      ["Add column right", "add_column_right", (c) => c.addColumnAfter()],
      ["Delete column", "remove", (c) => c.deleteColumn()],
    ],
  ],
  [
    "Table",
    [
      ["Header row on / off", "table_rows", (c) => c.toggleHeaderRow()],
      ["Delete table", "delete", (c) => c.deleteTable()],
    ],
  ],
];

function TableMenu({ editor }: { editor: Editor }) {
  const id = useId();
  const anchor = `--table-menu-${id.replace(/[^\w-]/g, "")}`;
  return (
    <>
      <Tool
        type="button"
        title="Table options"
        aria-pressed
        aria-haspopup="menu"
        popoverTarget={id}
        onMouseDown={keepSelection}
        style={{ anchorName: anchor } as CSSProperties}
      >
        <Icon name="table_edit" size="sm" />
        Table
        <Icon name="expand_more" size="sm" />
      </Tool>
      <Menu id={id} popover="auto" style={{ positionAnchor: anchor } as CSSProperties}>
        <TableGrid>
          {TABLE_GROUPS.map(([group, actions]) => (
            // biome-ignore lint/a11y/useSemanticElements: a group of menu items; fieldset is for form controls
            <div key={group} role="group" aria-label={group}>
              <ContextLabel>{group}</ContextLabel>
              {actions.map(([label, icon, run]) => (
                <MenuItem
                  key={label}
                  type="button"
                  data-danger={label === "Delete table" || undefined}
                  popoverTarget={id}
                  popoverTargetAction="hide"
                  onMouseDown={keepSelection}
                  onClick={() => run(editor.chain().focus()).run()}
                >
                  <Icon name={icon} size="sm" />
                  {label}
                </MenuItem>
              ))}
            </div>
          ))}
        </TableGrid>
      </Menu>
    </>
  );
}

function addLink(editor: Editor) {
  const current = editor.getAttributes("link").href as string | undefined;
  const href = window.prompt("Link address (https://…)", current ?? "https://");
  if (href === null) return;
  if (href.trim() === "" || href.trim() === "https://") {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
  } else if (SAFE_HREF.test(href.trim())) {
    editor.chain().focus().extendMarkRange("link").setLink({ href: href.trim() }).run();
  } else {
    window.alert("Links must start with http://, https:// or mailto:.");
  }
}

const BLOCKS = [
  ["p", "Normal text"],
  ["1", "Heading 1"],
  ["2", "Heading 2"],
  ["3", "Heading 3"],
] as const;

const ALIGNS = [
  ["left", "Align left", "format_align_left"],
  ["center", "Center", "format_align_center"],
  ["right", "Align right", "format_align_right"],
  ["justify", "Justify", "format_align_justify"],
] as const;

export function RichTextToolbar({ editor }: { editor: Editor }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const style = e.getAttributes("textStyle");
      return {
        block: e.isActive("heading") ? String(e.getAttributes("heading").level) : "p",
        font: (style.fontFamily as string | undefined) ?? "",
        size: (style.fontSize as string | undefined) ?? "",
        color: (style.color as string | undefined) ?? null,
        highlight: (e.getAttributes("highlight").color as string | undefined) ?? null,
        align: ALIGNS.find(([a]) => e.isActive({ textAlign: a }))?.[0] ?? "left",
        bold: e.isActive("bold"),
        italic: e.isActive("italic"),
        underline: e.isActive("underline"),
        strike: e.isActive("strike"),
        bullet: e.isActive("bulletList"),
        ordered: e.isActive("orderedList"),
        task: e.isActive("taskList"),
        quote: e.isActive("blockquote"),
        link: e.isActive("link"),
        codeBlock: e.isActive("codeBlock"),
        table: e.isActive("table"),
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
      };
    },
  });
  const chain = () => editor.chain().focus();

  return (
    <Bar>
      <Row role="toolbar" aria-label="Formatting">
        <ToolButton label="Undo" icon="undo" disabled={!s.canUndo} run={() => chain().undo().run()} />
        <ToolButton label="Redo" icon="redo" disabled={!s.canRedo} run={() => chain().redo().run()} />
        <Divider />
        <ToolSelect
          aria-label="Text style"
          value={s.block}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "p") chain().setParagraph().run();
            else
              chain()
                .setHeading({ level: Number(v) as 1 | 2 | 3 })
                .run();
          }}
        >
          {BLOCKS.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </ToolSelect>
        <ToolSelect
          aria-label="Font"
          value={s.font}
          onChange={(e) =>
            e.target.value ? chain().setFontFamily(e.target.value).run() : chain().unsetFontFamily().run()
          }
        >
          <option value="">Default font</option>
          {NOTE_STYLES.fonts.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </ToolSelect>
        <ToolSelect
          aria-label="Font size"
          value={s.size}
          onChange={(e) => (e.target.value ? chain().setFontSize(e.target.value).run() : chain().unsetFontSize().run())}
        >
          <option value="">Size</option>
          {NOTE_STYLES.sizes.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </ToolSelect>
        <Divider />
        <ToolButton label="Bold" icon="format_bold" active={s.bold} run={() => chain().toggleBold().run()} />
        <ToolButton label="Italic" icon="format_italic" active={s.italic} run={() => chain().toggleItalic().run()} />
        <ToolButton
          label="Underline"
          icon="format_underlined"
          active={s.underline}
          run={() => chain().toggleUnderline().run()}
        />
        <ToolButton
          label="Strikethrough"
          icon="strikethrough_s"
          active={s.strike}
          run={() => chain().toggleStrike().run()}
        />
        <ColorMenu
          label="Text colour"
          icon="format_color_text"
          kind="text"
          current={s.color}
          colors={NOTE_STYLES.colors}
          onPick={(color) => (color ? chain().setColor(color).run() : chain().unsetColor().run())}
        />
        <ColorMenu
          label="Highlight"
          icon="ink_highlighter"
          kind="highlight"
          current={s.highlight}
          colors={NOTE_STYLES.highlights}
          onPick={(color) => (color ? chain().setHighlight({ color }).run() : chain().unsetHighlight().run())}
        />
        <ToolButton label="Clear formatting" icon="format_clear" run={() => chain().unsetAllMarks().run()} />
        <Divider />
        {ALIGNS.map(([align, label, icon]) => (
          <ToolButton
            key={align}
            label={label}
            icon={icon}
            active={s.align === align}
            run={() => chain().setTextAlign(align).run()}
          />
        ))}
        <Divider />
        <ToolButton
          label="Bulleted list"
          icon="format_list_bulleted"
          active={s.bullet}
          run={() => chain().toggleBulletList().run()}
        />
        <ToolButton
          label="Numbered list"
          icon="format_list_numbered"
          active={s.ordered}
          run={() => chain().toggleOrderedList().run()}
        />
        <ToolButton label="Checklist" icon="checklist" active={s.task} run={() => chain().toggleTaskList().run()} />
        <ToolButton label="Quote" icon="format_quote" active={s.quote} run={() => chain().toggleBlockquote().run()} />
        <Divider />
        <ToolButton label="Link" icon="link" active={s.link} run={() => addLink(editor)} />
        {s.table ? (
          <TableMenu editor={editor} />
        ) : (
          <ToolButton
            label="Insert table"
            icon="table"
            text="Table"
            run={() => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
          />
        )}
        <ToolButton
          label="Code box (for programming code)"
          icon="code_blocks"
          text="Code box"
          active={s.codeBlock}
          run={() => chain().toggleCodeBlock().run()}
        />
      </Row>
    </Bar>
  );
}
