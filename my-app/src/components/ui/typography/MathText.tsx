import "katex/dist/katex.min.css";
import katex from "katex";

const MATH = /\\\(([\s\S]+?)\\\)/g;

export function MathText({ children }: { children: string }) {
  const parts = children.split(MATH);
  if (parts.length === 1) return children;
  return parts.map((part, i) =>
    i % 2 === 0 ? (
      part
    ) : (
      <span
        // biome-ignore lint/suspicious/noArrayIndexKey: the parts never reorder; the same text gives the same list
        key={i}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: KaTeX output, trust off, so no links or HTML from the input
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(part, { throwOnError: false }),
        }}
      />
    ),
  );
}
