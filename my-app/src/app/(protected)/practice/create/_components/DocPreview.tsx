import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useId, useRef, useState } from "react";
import styled from "styled-components";
import { iconButtonStyles } from "@/components/ui/actions/Button";
import { Spinner } from "@/components/ui/feedback/Spinner";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { openPdf, renderPage } from "../pdf";
import { isPdf } from "../schema";
import { fade, rise } from "./motion";

const PAGE_PX = 760;

const Dialog = styled.dialog`
  width: min(52rem, calc(100vw - 2rem));
  max-width: none;
  height: min(52rem, calc(100dvh - 2rem));
  max-height: none;
  margin: auto;
  padding: 0;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  color: ${theme.color.ink};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};

  &[open] {
    display: flex;
    flex-direction: column;
    ${rise}
  }

  &::backdrop {
    background: rgb(0 0 0 / 0.45);
    ${fade}
  }
`;

const Head = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0.75rem 0.75rem 1.25rem;
  border-bottom: ${theme.border} solid ${theme.color.border};

  > div {
    flex: 1;
    min-width: 0;
  }

  h2 {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const Close = styled.button`
  ${iconButtonStyles}`;

const Body = styled.div`
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 1rem;
  flex: 1;
  min-height: 0;
  padding: 1rem;
  overflow-y: auto;
  background: ${theme.color.surfaceAlt};
`;

const Page = styled.figure`
  display: grid;
  gap: 0.25rem;
  width: 100%;
  max-width: ${PAGE_PX / 16}rem;
  margin: 0;

  > img {
    width: 100%;
    border: 1px solid ${theme.color.border};
    border-radius: 0.25rem;
    background: ${theme.color.surface};
    ${fade}
  }

  > figcaption {
    color: ${theme.color.muted};
    font-size: ${theme.text.small};
    font-weight: ${theme.weight.bold};
    text-align: center;
  }
`;

const Plain = styled.pre`
  width: 100%;
  max-width: ${PAGE_PX / 16}rem;
  margin: 0;
  padding: 1.5rem;
  border: 1px solid ${theme.color.border};
  border-radius: 0.25rem;
  background: ${theme.color.surface};
  font-family: ${theme.font.body};
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

const Center = styled.div`
  display: grid;
  place-items: center;
  align-content: center;
  gap: 0.5rem;
  height: 100%;
  text-align: center;
`;

type Content =
  | { kind: "pdf"; count: number; pages: string[] }
  | { kind: "text"; text: string }
  | { kind: "none" }
  | { kind: "failed" };

export function DocPreview({ file, onClose }: { file: File; onClose: () => void }) {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [content, setContent] = useState<Content>();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    let ignore = false;
    let doc: PDFDocumentProxy | undefined;
    (async () => {
      try {
        if (isPdf(file)) {
          doc = await openPdf(file);
          if (ignore) return;
          setContent({ kind: "pdf", count: doc.numPages, pages: [] });
          for (let n = 1; n <= doc.numPages && !ignore; n++) {
            const page = await renderPage(doc, n, PAGE_PX);
            if (!ignore) setContent((c) => (c?.kind === "pdf" ? { ...c, pages: [...c.pages, page] } : c));
          }
        } else if (file.name.toLowerCase().endsWith(".txt")) {
          const text = await file.text();
          if (!ignore) setContent({ kind: "text", text });
        } else if (!ignore) {
          setContent({ kind: "none" });
        }
      } catch {
        if (!ignore) setContent({ kind: "failed" });
      }
    })();
    return () => {
      ignore = true;
      doc?.loadingTask.destroy();
    };
  }, [file]);

  return (
    <Dialog ref={dialogRef} aria-labelledby={`${id}-title`} onClose={onClose}>
      <Head>
        <div>
          <Text as="h2" id={`${id}-title`} $variant="h4" title={file.name}>
            {file.name}
          </Text>
          <Text $variant="small" $tone="muted">
            {content?.kind === "pdf" ? `${content.count} pages` : "Preview"}
          </Text>
        </div>
        <Close type="button" aria-label="Close preview" onClick={() => dialogRef.current?.close()}>
          <Icon name="close" />
        </Close>
      </Head>
      <Body>
        {content === undefined && (
          <Center>
            <Spinner size="lg" label="Opening the document" />
          </Center>
        )}
        {content?.kind === "pdf" &&
          content.pages.map((src, i) => (
            <Page key={`page-${i + 1}`}>
              {/* biome-ignore lint/performance/noImgElement: PDF pages drawn in the browser as data URLs; next/image can't optimise them */}
              <img src={src} alt={`Page ${i + 1} of ${file.name}`} />
              <figcaption>Page {i + 1}</figcaption>
            </Page>
          ))}
        {content?.kind === "pdf" && content.pages.length < content.count && <Spinner label="Loading more pages" />}
        {content?.kind === "text" && <Plain>{content.text}</Plain>}
        {(content?.kind === "none" || content?.kind === "failed") && (
          <Center>
            <Icon name="visibility_off" size="xl" color="muted" />
            <Text $weight="bold">
              {content.kind === "none" ? "No preview for this file type" : "We couldn't open this document"}
            </Text>
            <Text $variant="small" $tone="muted">
              {content.kind === "none"
                ? "Previews work for PDF and TXT files. You can still make a test from it."
                : "Try uploading it again, or use another file."}
            </Text>
          </Center>
        )}
      </Body>
    </Dialog>
  );
}
