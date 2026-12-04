import type { ComponentProps, ReactNode } from "react";
import styled, { keyframes } from "styled-components";
import { theme } from "@/lib/theme";
import { SPRING } from "../(protected)/_components/island";

const pop = keyframes`
  from {
    opacity: 0;
    scale: 0.3;
    translate: 0 2rem;
  }
`;

const burst = keyframes`
  from {
    opacity: 0;
    scale: 0.6;
  }
`;

const Art = styled.svg`
  width: 100%;
  height: auto;
  overflow: visible;

  .cream { fill: ${theme.color.goldTint}; }
  .sky { fill: ${theme.color.blueTint}; }
  .blue { fill: ${theme.color.blue}; }
  .blueDark { fill: ${theme.color.blueDark}; }
  .green { fill: ${theme.color.green}; }
  .greenDark { fill: ${theme.color.greenDark}; }
  .pink { fill: ${theme.color.pink}; }
  .gold { fill: ${theme.color.gold}; }
  .goldDark { fill: ${theme.color.goldDark}; }
  .wood { fill: ${theme.color.orangeTint}; }
  .ink { fill: ${theme.color.ink}; }
  .grey { fill: ${theme.color.border}; }
  .white { fill: ${theme.color.surface}; }
  .paper { fill: ${theme.color.surface}; stroke: ${theme.color.border}; stroke-width: 3; }
  .blush { fill: ${theme.color.pink}; opacity: 0.3; }
  .gold.star { stroke: ${theme.color.gold}; stroke-width: 4; stroke-linejoin: round; }
  .line { fill: none; stroke: ${theme.color.ink}; stroke-width: 8; stroke-linecap: round; stroke-linejoin: round; }
  .face { fill: none; stroke: ${theme.color.ink}; stroke-width: 4; stroke-linecap: round; }
  .tick { fill: none; stroke: ${theme.color.green}; stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; }
  .handle { fill: none; stroke: ${theme.color.blue}; stroke-width: 10; stroke-linecap: round; }
  .rays { fill: none; stroke: ${theme.color.goldDark}; stroke-width: 6; stroke-linecap: round; }
  .label { font-weight: ${theme.weight.heavy}; }

  .pop { animation: ${pop} 1000ms ${SPRING} both; transform-box: fill-box; transform-origin: 50% 100%; }
  .burst { animation: ${burst} 1200ms ${SPRING} both; transform-box: fill-box; transform-origin: center; }

  @media (prefers-reduced-motion: reduce) {
    .pop, .burst { animation: none; }
  }
`;

const STAR = "0,-18 4.7,-6.5 17.1,-5.6 7.6,2.5 10.6,14.6 0,8 -10.6,14.6 -7.6,2.5 -17.1,-5.6 -4.7,-6.5";
const SPARKLE = "M0 -12 Q2 -2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z";

type Spot = { x: number; y: number; s?: number; className?: string };

function Star({ x, y, s = 1 }: Spot) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <polygon className="gold star spin" points={STAR} />
    </g>
  );
}

function Sparkle({ x, y, s = 1, className = "gold" }: Spot) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className={`${className} twinkle`} d={SPARKLE} />
    </g>
  );
}

function Pop({ n, children }: { n: number; children: ReactNode }) {
  return (
    <g className="pop" style={{ animationDelay: `${200 + n * 120}ms` }}>
      <g className="wobble">{children}</g>
    </g>
  );
}

function Burst({ delay, children }: { delay: number; children: ReactNode }) {
  return (
    <g className="burst" style={{ animationDelay: `${delay}ms` }}>
      {children}
    </g>
  );
}

function Limb({
  kind,
  pivot,
  swing,
  children,
}: {
  kind: "arm" | "leg";
  pivot: string;
  swing?: number;
  children: ReactNode;
}) {
  return (
    <g className={kind} data-pivot={pivot} data-swing={swing}>
      {children}
    </g>
  );
}

function Scene(props: ComponentProps<typeof Art>) {
  return <Art viewBox="0 0 360 440" aria-hidden="true" focusable="false" {...props} />;
}

export function MascotsLeft({ className }: { className?: string }) {
  return (
    <Scene className={className}>
      <Burst delay={0}>
        <circle className="cream" cx="196" cy="236" r="128" />
        <circle className="sky" cx="62" cy="352" r="54" />
        <circle className="cream" cx="304" cy="392" r="32" />
      </Burst>

      <Burst delay={900}>
        <circle className="green" cx="30" cy="34" r="14" />
        <circle className="pink" cx="34" cy="292" r="9" />
        <circle className="blue" cx="332" cy="290" r="10" />
        <circle className="gold" cx="262" cy="20" r="7" />
        <Star x={250} y={64} s={0.8} />
        <Star x={118} y={414} s={0.7} />
        <Sparkle x={154} y={60} />
        <Sparkle x={330} y={150} className="blue" />
        <Sparkle x={24} y={140} s={0.8} className="blue" />
      </Burst>

      <Pop n={1}>
        <g transform="translate(40 92) rotate(-30)">
          <rect className="pink" x="-16" y="0" width="22" height="22" rx="6" />
          <rect className="grey" x="2" y="0" width="8" height="22" />
          <rect className="gold" x="10" y="0" width="68" height="22" />
          <rect className="goldDark" x="10" y="8" width="68" height="6" />
          <polygon className="wood" points="78,0 102,11 78,22" />
          <polygon className="ink" points="94,7 102,11 94,15" />
        </g>
      </Pop>

      <Pop n={2}>
        <g transform="translate(8 176) rotate(-10)">
          <rect className="paper" width="76" height="92" rx="12" />
          <text className="pink label" x="14" y="44" fontSize="30">
            A+
          </text>
          <rect className="grey" x="14" y="58" width="48" height="7" rx="3.5" />
          <rect className="grey" x="14" y="72" width="32" height="7" rx="3.5" />
        </g>
      </Pop>

      <Pop n={3}>
        <path
          className="pink"
          transform="translate(292 86) rotate(12)"
          d="M0 6 C0 -4 14 -6 16 4 C18 -6 32 -4 32 6 C32 18 16 28 16 28 C16 28 0 18 0 6Z"
        />
        <g transform="translate(300 24)">
          <polygon className="blue" points="0,12 44,0 24,36" />
          <polygon className="blueDark" points="16,20 44,0 24,36" />
        </g>
      </Pop>

      <Pop n={0}>
        <Limb kind="leg" pivot="172 300">
          <path className="line" d="M172 300 L164 350" />
          <rect className="gold" x="142" y="342" width="34" height="18" rx="9" />
        </Limb>
        <Limb kind="leg" pivot="232 300">
          <path className="line" d="M232 300 L246 342 L266 336" />
          <ellipse className="gold" cx="276" cy="334" rx="16" ry="10" />
        </Limb>
        <Limb kind="arm" pivot="120 236">
          <path className="line" d="M120 236 L78 258 L60 240" />
        </Limb>
        <Limb kind="arm" pivot="276 222" swing={12}>
          <path className="line" d="M276 222 L318 200 L330 214" />
          <Star x={336} y={194} s={1.1} />
        </Limb>

        <rect className="paper" x="128" y="122" width="168" height="186" rx="26" />
        <rect className="blue" x="112" y="112" width="168" height="186" rx="26" />
        <path className="blueDark" d="M138 112 H156 V298 H138 A26 26 0 0 1 112 272 V138 A26 26 0 0 1 138 112Z" />
        <rect className="white" x="180" y="138" width="76" height="26" rx="8" />
        <rect className="blue" x="192" y="148" width="52" height="6" rx="3" />

        <g className="eyes">
          <ellipse className="ink" cx="196" cy="214" rx="9" ry="13" />
          <ellipse className="ink" cx="238" cy="214" rx="9" ry="13" />
          <circle className="white" cx="199" cy="209" r="3" />
          <circle className="white" cx="241" cy="209" r="3" />
        </g>
        <ellipse className="blush" cx="180" cy="240" rx="9" ry="6" />
        <ellipse className="blush" cx="254" cy="240" rx="9" ry="6" />
        <path className="face" d="M206 238 Q217 250 228 238" />
      </Pop>
    </Scene>
  );
}

const BUMPS = [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
  const rad = (deg * Math.PI) / 180;
  return { cx: 112 + 46 * Math.cos(rad), cy: 150 + 46 * Math.sin(rad) };
});

const PETALS = [0, 60, 120, 180, 240, 300].map((deg) => {
  const rad = (deg * Math.PI) / 180;
  return { cx: 262 + 34 * Math.cos(rad), cy: 186 + 34 * Math.sin(rad) };
});

export function MascotsRight({ className }: { className?: string }) {
  return (
    <Scene className={className}>
      <Burst delay={0}>
        <circle className="cream" cx="190" cy="256" r="120" />
        <circle className="cream" cx="322" cy="396" r="28" />
        <rect className="sky" x="24" y="28" width="60" height="60" rx="16" />
        <text className="blueDark label" x="54" y="68" fontSize="26" textAnchor="middle">
          Aa
        </text>
      </Burst>

      <Burst delay={900}>
        <circle className="pink" cx="140" cy="34" r="7" />
        <circle className="blue" cx="40" cy="388" r="12" />
        <circle className="gold" cx="344" cy="300" r="10" />
        <circle className="green" cx="298" cy="336" r="8" />
        <Star x={330} y={250} s={0.9} />
        <Sparkle x={30} y={244} />
        <Sparkle x={250} y={30} className="blue" />
        <Sparkle x={112} y={400} s={0.8} className="pink" />
      </Burst>

      <Pop n={4}>
        <circle className="paper" cx="196" cy="44" r="24" />
        <path className="tick" d="M184 44 L193 53 L208 36" />
        <rect className="green" x="300" y="100" width="56" height="32" rx="16" />
        <polygon className="green" points="308,126 304,142 322,130" />
        <circle className="white" cx="314" cy="116" r="4" />
        <circle className="white" cx="328" cy="116" r="4" />
        <circle className="white" cx="342" cy="116" r="4" />
      </Pop>

      <Pop n={3}>
        <path className="handle" d="M78 318 L98 338" />
        <circle className="blue" cx="60" cy="300" r="24" />
        <circle className="white" cx="60" cy="300" r="14" />
      </Pop>

      <Pop n={5}>
        <g className="bee">
          <g transform="translate(300 62) rotate(-10)">
            <g className="wings">
              <ellipse className="paper" cx="-4" cy="-18" rx="9" ry="13" transform="rotate(-20 -4 -18)" />
              <ellipse className="paper" cx="8" cy="-18" rx="9" ry="13" transform="rotate(20 8 -18)" />
            </g>
            <polygon className="ink" points="-21,-3 -30,0 -21,3" />
            <rect className="gold" x="-22" y="-15" width="44" height="30" rx="15" />
            <rect className="ink" x="-6" y="-15" width="4" height="30" />
            <rect className="ink" x="2" y="-15" width="4" height="30" />
            <circle className="ink" cx="13" cy="-3" r="3" />
          </g>
        </g>
      </Pop>

      <Pop n={0}>
        <Limb kind="leg" pivot="98 192">
          <path className="line" d="M98 192 L92 236 L76 240" />
          <ellipse className="pink" cx="72" cy="240" rx="12" ry="8" />
        </Limb>
        <Limb kind="leg" pivot="128 192">
          <path className="line" d="M128 192 L138 234" />
          <ellipse className="pink" cx="144" cy="238" rx="12" ry="8" />
        </Limb>
        <Limb kind="arm" pivot="80 160">
          <path className="line" d="M80 160 L40 176 L34 160" />
        </Limb>
        <Limb kind="arm" pivot="146 140">
          <path className="line" d="M146 140 L180 124" />
        </Limb>
        <path className="greenDark" d="M112 102 C108 86 118 78 128 80 C128 92 120 100 112 102Z" />
        {BUMPS.map((b) => (
          <circle key={`${b.cx}-${b.cy}`} className="green" cx={b.cx} cy={b.cy} r="16" />
        ))}
        <circle className="green" cx="112" cy="150" r="48" />
        <path className="face" d="M94 146 Q101 138 108 146" />
        <path className="face" d="M118 146 Q125 138 132 146" />
        <path className="face" d="M102 162 Q113 172 124 162" />
        <ellipse className="blush" cx="88" cy="160" rx="8" ry="5" />
        <ellipse className="blush" cx="138" cy="160" rx="8" ry="5" />
      </Pop>

      <Pop n={1}>
        <Limb kind="leg" pivot="250 240">
          <path className="line" d="M250 240 L240 276" />
          <ellipse className="blue" cx="236" cy="280" rx="12" ry="8" />
        </Limb>
        <Limb kind="leg" pivot="276 240">
          <path className="line" d="M276 240 L292 272" />
          <ellipse className="blue" cx="298" cy="276" rx="12" ry="8" />
        </Limb>
        <Limb kind="arm" pivot="228 196">
          <path className="line" d="M228 196 L206 212" />
        </Limb>
        <Limb kind="arm" pivot="298 196">
          <path className="line" d="M298 196 L322 184 L330 194" />
        </Limb>
        {PETALS.map((p) => (
          <circle key={`${p.cx}-${p.cy}`} className="pink" cx={p.cx} cy={p.cy} r="26" />
        ))}
        <circle className="gold" cx="262" cy="186" r="28" />
        <path className="face" d="M248 182 Q254 176 260 182" />
        <path className="face" d="M266 182 Q272 176 278 182" />
        <path className="face" d="M254 194 Q263 202 272 194" />
      </Pop>

      <Pop n={2}>
        <path className="rays" d="M196 280 V266 M156 296 L146 286 M236 296 L246 286" />
        <Limb kind="leg" pivot="182 384">
          <path className="line" d="M182 384 L176 418 L160 422" />
          <ellipse className="green" cx="156" cy="424" rx="12" ry="8" />
        </Limb>
        <Limb kind="leg" pivot="210 384">
          <path className="line" d="M210 384 L220 418" />
          <ellipse className="green" cx="226" cy="420" rx="12" ry="8" />
        </Limb>
        <Limb kind="arm" pivot="160 330" swing={18}>
          <path className="line" d="M160 330 L132 316 L128 298" />
        </Limb>
        <Limb kind="arm" pivot="232 336">
          <path className="line" d="M232 336 L258 352" />
        </Limb>
        <rect className="grey" x="178" y="366" width="36" height="22" rx="6" />
        <rect className="ink" x="178" y="374" width="36" height="4" />
        <rect className="gold" x="180" y="348" width="32" height="22" rx="6" />
        <circle className="gold" cx="196" cy="330" r="40" />
        <ellipse className="white" cx="176" cy="312" rx="6" ry="10" transform="rotate(30 176 312)" />
        <g className="eyes">
          <circle className="ink" cx="182" cy="328" r="5" />
          <circle className="ink" cx="210" cy="328" r="5" />
        </g>
        <path className="face" d="M186 342 Q196 352 206 342" />
      </Pop>
    </Scene>
  );
}
