import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useEffectEvent, useId, useState } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Spinner } from "@/components/ui/feedback/Spinner";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { PRACTICE } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { openPdf, renderPage } from "../pdf";
import { fade, pop } from "./motion";
import { Panel, PanelBody, PanelEmpty, PanelHead, PanelTitle } from "./Panel";

const THUMB_PX = 200;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(5rem, 1fr));
  gap: 0.75rem;
  padding: 0.25rem;

  @media (min-width: 64rem) {
    grid-template-columns: repeat(auto-fill, minmax(7.5rem, 1fr));
    gap: 1rem;
  }
`;

const Tile = styled.button`
  position: relative;
  display: grid;
  gap: 0.25rem;
  padding: 0.375rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.sm};
  background: ${theme.color.surface};
  box-shadow: 0 2px 0 ${theme.color.border};
  color: ${theme.color.muted};
  font: inherit;
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.bold};
  cursor: pointer;

  > img,
  > span:first-child {
    width: 100%;
    aspect-ratio: 3 / 4;
    border: 1px solid ${theme.color.border};
    border-radius: 0.25rem;
    background: ${theme.color.surfaceAlt};
    object-fit: contain;
  }

  > img {
    ${fade}
  }

  transition:
    border-color 120ms ease,
    background 120ms ease,
    transform 80ms ease;

  &:hover:enabled {
    border-color: ${theme.color.blue};
    transform: translateY(-2px);
  }

  &:active:enabled {
    box-shadow: none;
    transform: translateY(2px);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:hover:enabled,
    &:active:enabled {
      transform: none;
    }
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  &[aria-pressed="true"] {
    border-color: ${theme.color.blue};
    background: ${theme.color.blueTint};
    box-shadow: 0 2px 0 ${theme.color.blue};
    color: ${theme.color.blueDark};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const Check = styled.span`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  display: grid;
  place-items: center;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.blue};
  color: ${theme.color.surface};
  ${pop}
`;

const ErrorText = styled(Text)`
  color: ${theme.color.pinkDark};
`;

const HeadRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;

type PagePickerProps = {
  file: File;
  value: number[];
  onChange: (pages: number[]) => void;
  onPreview: () => void;
  error?: string;
};

export function PagePicker({ file, value, onChange, onPreview, error }: PagePickerProps) {
  const id = useId();
  const [pdf, setPdf] = useState<{ count: number; thumbs: string[] } | "failed">();
  const pickAllIfShort = useEffectEvent((count: number) => {
    if (count <= PRACTICE.maxPages) onChange(Array.from({ length: count }, (_, i) => i + 1));
  });

  useEffect(() => {
    let ignore = false;
    let doc: PDFDocumentProxy | undefined;
    (async () => {
      try {
        doc = await openPdf(file);
        if (ignore) return;
        setPdf({ count: doc.numPages, thumbs: [] });
        pickAllIfShort(doc.numPages);
        for (let n = 1; n <= doc.numPages && !ignore; n++) {
          const thumb = await renderPage(doc, n, THUMB_PX);
          if (!ignore) setPdf((p) => (typeof p === "object" ? { ...p, thumbs: [...p.thumbs, thumb] } : p));
        }
      } catch {
        if (!ignore) setPdf("failed");
      }
    })();
    return () => {
      ignore = true;
      doc?.loadingTask.destroy();
    };
  }, [file]);

  const full = value.length >= PRACTICE.maxPages;
  const toggle = (n: number) =>
    onChange(value.includes(n) ? value.filter((p) => p !== n) : [...value, n].sort((a, b) => a - b));

  return (
    <Panel aria-labelledby={`${id}-title`}>
      <PanelHead>
        <HeadRow>
          <PanelTitle id={`${id}-title`}>Pages</PanelTitle>
          <Button variant="secondary" onClick={onPreview}>
            <Icon name="visibility" size="sm" />
            Preview
          </Button>
        </HeadRow>
        <Text id={`${id}-status`} $variant="small" $tone="muted" aria-live="polite">
          {pdf === "failed"
            ? "We couldn't open this PDF. Try another file."
            : pdf
              ? `${value.length} of ${PRACTICE.maxPages} pages picked · ${pdf.count} in ${file.name}`
              : "Reading the PDF…"}
        </Text>
        {error && (
          <ErrorText id={`${id}-error`} $variant="small" $weight="bold">
            {error}
          </ErrorText>
        )}
      </PanelHead>
      <PanelBody>
        {pdf === undefined && (
          <PanelEmpty>
            <Spinner size="lg" decorative />
          </PanelEmpty>
        )}
        {typeof pdf === "object" && (
          <Grid
            role="group"
            aria-labelledby={`${id}-title`}
            aria-describedby={`${id}-status${error ? ` ${id}-error` : ""}`}
          >
            {Array.from({ length: pdf.count }, (_, i) => i + 1).map((n) => {
              const on = value.includes(n);
              return (
                <Tile key={n} type="button" aria-pressed={on} disabled={!on && full} onClick={() => toggle(n)}>
                  {pdf.thumbs[n - 1] ? (
                    // biome-ignore lint/performance/noImgElement: page thumbnails drawn in the browser as data URLs
                    <img src={pdf.thumbs[n - 1]} alt="" />
                  ) : (
                    <span />
                  )}
                  Page {n}
                  {on && (
                    <Check>
                      <Icon name="check" size="sm" />
                    </Check>
                  )}
                </Tile>
              );
            })}
          </Grid>
        )}
      </PanelBody>
    </Panel>
  );
}
