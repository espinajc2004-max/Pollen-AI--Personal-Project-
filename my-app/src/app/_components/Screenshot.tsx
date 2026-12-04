import Image, { type StaticImageData } from "next/image";
import styled from "styled-components";
import { theme } from "@/lib/theme";

const Frame = styled.figure`
  overflow: hidden;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};

  &[data-device="phone"] {
    border: 0.375rem solid ${theme.color.ink};
    border-radius: 1.5rem;
    box-shadow: 0 ${theme.edge} 0 ${theme.color.muted};
  }

  img {
    display: block;
    width: 100%;
    height: auto;
  }
`;

const Bar = styled.div`
  display: flex;
  gap: 0.375rem;
  padding: 0.5rem 0.75rem;
  border-bottom: ${theme.border} solid ${theme.color.border};
  background: ${theme.color.surfaceAlt};

  span {
    width: 0.625rem;
    height: 0.625rem;
    border-radius: ${theme.radius.pill};
  }

  [data-dot="pink"] { background: ${theme.color.pink}; }
  [data-dot="gold"] { background: ${theme.color.gold}; }
  [data-dot="green"] { background: ${theme.color.green}; }
`;

type ScreenshotProps = {
  src: StaticImageData;
  alt: string;
  sizes: string;
  device?: "desktop" | "phone";
  preload?: boolean;
  className?: string;
};

export function Screenshot({ src, alt, sizes, device = "desktop", preload, className }: ScreenshotProps) {
  return (
    <Frame data-device={device} className={className}>
      {device === "desktop" && (
        <Bar aria-hidden>
          <span data-dot="pink" />
          <span data-dot="gold" />
          <span data-dot="green" />
        </Bar>
      )}
      <Image src={src} alt={alt} sizes={sizes} preload={preload} placeholder="blur" />
    </Frame>
  );
}
