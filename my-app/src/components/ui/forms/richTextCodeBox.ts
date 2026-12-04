import { CodeBlock } from "@tiptap/extension-code-block";
import { Plugin, PluginKey, TextSelection } from "@tiptap/pm/state";

type Run = { text: string; color: string | null };

const BLOCK = /^(DIV|P|LI|TR|H[1-6]|PRE|BLOCKQUOTE)$/;
const SKIP = /^(STYLE|SCRIPT|META|TITLE|HEAD)$/;
const isSet = (c: string) => c !== "" && c !== "transparent" && c !== "rgba(0, 0, 0, 0)";

export function readColours(html: string) {
  const body = new DOMParser().parseFromString(html, "text/html").body;
  const runs: Run[] = [];
  let text = "";
  let background: string | null = null;
  let color: string | null = null;

  const walk = (node: Node, inherited: string | null) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = (node.textContent ?? "").replace(/ /g, " ");
      if (value) runs.push({ text: value, color: inherited });
      text += value;
      return;
    }
    if (!(node instanceof HTMLElement) || SKIP.test(node.tagName)) return;
    if (node.tagName === "BR") {
      runs.push({ text: "\n", color: null });
      text += "\n";
      return;
    }
    if (BLOCK.test(node.tagName) && text && !text.endsWith("\n")) {
      runs.push({ text: "\n", color: null });
      text += "\n";
    }
    const own = isSet(node.style.color) ? node.style.color : null;
    if (!background && isSet(node.style.backgroundColor)) {
      background = node.style.backgroundColor;
      color = own ?? inherited;
    }
    for (const child of node.childNodes) walk(child, own ?? inherited);
  };
  walk(body, null);
  while (runs.at(-1)?.text === "\n") runs.pop();
  return { runs, background, color };
}

const colourAttr = (name: "background" | "color", css: string) => ({
  default: null,
  parseHTML: (el: HTMLElement) => (isSet(el.style.getPropertyValue(css)) ? el.style.getPropertyValue(css) : null),
  renderHTML: (attrs: Record<string, unknown>) => (attrs[name] ? { style: `${css}: ${attrs[name]}` } : {}),
});

export const CodeBox = CodeBlock.extend({
  marks: "textStyle",

  addAttributes() {
    return {
      ...this.parent?.(),
      background: colourAttr("background", "background-color"),
      color: colourAttr("color", "color"),
    };
  },

  addProseMirrorPlugins() {
    const pasteColours = new Plugin({
      key: new PluginKey("codeBoxPasteColours"),
      props: {
        handlePaste: (view, event) => {
          const data = event.clipboardData;
          const html = data?.getData("text/html");
          const { state } = view;
          const { $from, from, to } = state.selection;
          const inBox = $from.parent.type.name === this.name;
          if (!html || !(inBox || data?.getData("vscode-editor-data"))) return false;

          const { runs, background, color } = readColours(html);
          const nodes = runs.map((r) =>
            state.schema.text(r.text, r.color ? [state.schema.marks.textStyle.create({ color: r.color })] : []),
          );
          if (!nodes.length) return false;

          const { tr } = state;
          if (inBox) {
            if (background)
              tr.setNodeMarkup($from.before(), undefined, {
                ...$from.parent.attrs,
                background,
                color,
              });
            tr.replaceWith(from, to, nodes);
            const size = nodes.reduce((n, node) => n + node.nodeSize, 0);
            tr.setSelection(TextSelection.create(tr.doc, from + size));
          } else {
            tr.replaceSelectionWith(this.type.create({ background, color }, nodes));
          }
          view.dispatch(tr.scrollIntoView());
          return true;
        },
      },
    });
    return [pasteColours, ...(this.parent?.() ?? [])];
  },
});
