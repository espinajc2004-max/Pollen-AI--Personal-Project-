import { type ReactNode, useId } from "react";
import styled, { css } from "styled-components";
import { theme } from "@/lib/theme";

const paint = css`
  .green { fill: ${theme.color.green}; }
  .greenDark { fill: ${theme.color.greenDark}; }
  .blue { fill: ${theme.color.blue}; }
  .blueDark { fill: ${theme.color.blueDark}; }
  .pink { fill: ${theme.color.pink}; }
  .gold { fill: ${theme.color.gold}; }
  .ink { fill: ${theme.color.ink}; }
  .white { fill: ${theme.color.surface}; }
  .blush { fill: ${theme.color.pink}; opacity: 0.3; }
  .hand { stroke-width: 4; }
  .hand.green { stroke: ${theme.color.greenDark}; }
  .hand.blue { stroke: ${theme.color.blueDark}; }
  .hand.gold { stroke: ${theme.color.goldDark}; }
  .wing { fill: ${theme.color.surface}; stroke: ${theme.color.border}; stroke-width: 4; }
  .line { fill: none; stroke: ${theme.color.ink}; stroke-width: 8; stroke-linecap: round; }
  .face { fill: none; stroke: ${theme.color.ink}; stroke-width: 4; stroke-linecap: round; }
`;

const Art = styled.svg`
  position: absolute;
  bottom: 100%;
  right: 1.5rem;
  translate: 0 15.2%;
  width: 6rem;
  height: auto;
  overflow: visible;
  ${paint}

  @media (min-width: 40rem) {
    right: 2rem;
    width: 8rem;
  }
`;

type Kind = "pollen" | "notebook" | "flower";

const ring = (n: number, cx: number, cy: number, r: number) =>
  Array.from({ length: n }, (_, i) => {
    const rad = (i * 2 * Math.PI) / n;
    return { cx: cx + r * Math.cos(rad), cy: cy + r * Math.sin(rad) };
  });
const BUMPS = ring(8, 80, 96, 40);
const PETALS = ring(6, 80, 84, 30);

function Eyes({ y, big }: { y: number; big?: boolean }) {
  const [rx, ry] = big ? [7, 10] : [6, 8];
  return (
    <g className="eyes">
      <ellipse className="ink" cx="66" cy={y} rx={rx} ry={ry} />
      <ellipse className="ink" cx="94" cy={y} rx={rx} ry={ry} />
      <circle className="white" cx="68.5" cy={y - 3.5} r="2.5" />
      <circle className="white" cx="96.5" cy={y - 3.5} r="2.5" />
    </g>
  );
}

function Face({ y }: { y: number }) {
  return (
    <>
      <ellipse className="blush" cx="54" cy={y} rx="7" ry="4.5" />
      <ellipse className="blush" cx="106" cy={y} rx="7" ry="4.5" />
      <path className="face" d={`M71 ${y} Q80 ${y + 8} 89 ${y}`} />
    </>
  );
}

const BODY: Record<Kind, ReactNode> = {
  pollen: (
    <>
      <path className="greenDark" d="M80 44 C76 26 88 18 100 20 C100 34 90 42 80 44Z" />
      {BUMPS.map((b) => (
        <circle key={`${b.cx}-${b.cy}`} className="green" cx={b.cx} cy={b.cy} r="15" />
      ))}
      <circle className="green" cx="80" cy="96" r="42" />
      <Eyes y={84} big />
      <Face y={100} />
    </>
  ),
  notebook: (
    <>
      <rect className="blue" x="36" y="30" width="88" height="110" rx="18" />
      <path className="blueDark" d="M54 30 H64 V140 H54 A18 18 0 0 1 36 122 V48 A18 18 0 0 1 54 30Z" />
      <rect className="white" x="74" y="42" width="40" height="16" rx="5" />
      <rect className="blue" x="80" y="48" width="28" height="4" rx="2" />
      <Eyes y={80} big />
      <Face y={98} />
    </>
  ),
  flower: (
    <>
      {PETALS.map((p) => (
        <circle key={`${p.cx}-${p.cy}`} className="pink" cx={p.cx} cy={p.cy} r="22" />
      ))}
      <circle className="gold" cx="80" cy="84" r="26" />
      <Eyes y={80} />
      <path className="face" d="M72 94 Q80 101 88 94" />
    </>
  ),
};

const HAND: Record<Kind, string> = {
  pollen: "green",
  notebook: "blue",
  flower: "green",
};

export function WhyMascot({ kind = "pollen", className }: { kind?: Kind; className?: string }) {
  const clip = useId();
  const hand = `hand ${HAND[kind]}`;
  return (
    <Art viewBox="0 0 160 132" className={className} aria-hidden="true" focusable="false">
      <clipPath id={clip}>
        <rect y="-40" width="160" height="152" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <g className="wobble">{BODY[kind]}</g>
      </g>
      <ellipse className={hand} cx="42" cy="114" rx="13" ry="9" />
      {kind === "pollen" ? (
        <ellipse className={hand} cx="118" cy="114" rx="13" ry="9" />
      ) : (
        <g className="arm" data-pivot="120 96" data-swing="16">
          <path className="line" d="M120 96 L142 78 L146 58" />
          <circle className={hand} cx="146" cy="52" r="9" />
        </g>
      )}
    </Art>
  );
}

const Side = styled.svg`
  display: none;
  position: absolute;
  top: 50%;
  right: 100%;
  translate: 20% -50%;
  height: auto;
  overflow: visible;
  ${paint}

  @media (min-width: 80rem) {
    display: block;
    width: clamp(8rem, calc(57.5vw - 38rem), 15rem);
  }
`;

export function BeePeek() {
  return (
    <Side viewBox="0 0 200 240" aria-hidden="true" focusable="false">
      <clipPath id="why-bee-edge">
        <rect x="-60" y="-40" width="220" height="320" />
      </clipPath>
      <clipPath id="why-bee-body">
        <ellipse cx="128" cy="134" rx="68" ry="74" />
      </clipPath>
      <g clipPath="url(#why-bee-edge)">
        <g className="wobble">
          <g transform="rotate(-10 128 134)">
            <g className="wings">
              <ellipse className="wing" cx="78" cy="62" rx="22" ry="34" transform="rotate(-30 78 62)" />
              <ellipse className="wing" cx="104" cy="50" rx="18" ry="28" transform="rotate(-10 104 50)" />
            </g>
            <path className="line" d="M112 72 Q102 44 86 32" />
            <path className="line" d="M144 70 Q148 44 162 30" />
            <circle className="ink" cx="84" cy="30" r="8" />
            <circle className="ink" cx="164" cy="28" r="8" />
            <ellipse className="gold" cx="128" cy="134" rx="68" ry="74" />
            <g clipPath="url(#why-bee-body)">
              <rect className="ink" x="40" y="170" width="180" height="16" />
              <rect className="ink" x="40" y="198" width="180" height="14" />
            </g>
            <g className="eyes">
              <ellipse className="ink" cx="106" cy="116" rx="9" ry="13" />
              <ellipse className="ink" cx="144" cy="116" rx="9" ry="13" />
              <circle className="white" cx="109" cy="111" r="3" />
              <circle className="white" cx="147" cy="111" r="3" />
            </g>
            <ellipse className="blush" cx="90" cy="142" rx="9" ry="6" />
            <ellipse className="blush" cx="158" cy="142" rx="9" ry="6" />
            <path className="face" d="M114 142 Q125 154 136 142" />
          </g>
        </g>
      </g>
      <ellipse className="hand gold" cx="160" cy="112" rx="11" ry="15" />
      <ellipse className="hand gold" cx="160" cy="172" rx="11" ry="15" />
    </Side>
  );
}
