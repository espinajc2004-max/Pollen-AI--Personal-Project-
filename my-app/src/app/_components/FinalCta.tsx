import Link from "next/link";
import type { CSSProperties } from "react";
import styled from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { Container } from "./Container";
import { HeroMotion } from "./HeroMotion";
import { LinkButton } from "./LinkButton";
import { Tile } from "./WhyCards";
import { WhyMascot } from "./WhyMascot";

const Copy = styled(Container)`
  display: grid;
  justify-items: center;
  gap: 1.5rem;
  padding-top: 4rem;
  text-align: center;

  > h2 {
    max-width: 36rem;
    color: ${theme.color.blueDark};
  }

  a {
    width: min(100%, 20rem);
  }

  @media (min-width: 48rem) {
    padding-top: 6rem;
  }
`;

const Stage = styled.div`
  overflow-x: clip;
  pointer-events: none;
`;

const Scene = styled.div`
  position: relative;
  left: 50%;
  translate: -50% 0;
  width: max(100%, 48rem);
  aspect-ratio: 1440 / 560;

  > svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
`;

const Jar = styled.span`
  position: absolute;
  left: 50%;
  bottom: 16%;
  translate: -50% 0;
  width: max(15%, 7.5rem);

  > svg {
    display: block;
    width: 100%;
    height: auto;
  }
`;

const Buddy = styled.span`
  position: absolute;
  top: 7%;
  left: 6%;
  width: 88%;

  > svg {
    right: auto;
    left: 0;
    width: 100%;
  }
`;

const Piece = styled.span`
  position: absolute;
  left: var(--l);
  top: var(--t);
  width: var(--w);
  translate: -50% -50%;
  rotate: var(--rot);
`;

type Color = "green" | "orange" | "gold" | "pink" | "purple" | "teal" | "blue";
type Spot = {
  color: Color;
  icon?: IconName;
  l: string;
  t: string;
  w: string;
  rot: string;
};

const PIECES: Spot[] = [
  {
    icon: "emoji_events",
    color: "gold",
    l: "22%",
    t: "30%",
    w: "4rem",
    rot: "-10deg",
  },
  {
    icon: "ink_highlighter",
    color: "pink",
    l: "33%",
    t: "20%",
    w: "3.5rem",
    rot: "12deg",
  },
  {
    icon: "timer",
    color: "orange",
    l: "37%",
    t: "50%",
    w: "3.5rem",
    rot: "8deg",
  },
  {
    icon: "edit_note",
    color: "purple",
    l: "63%",
    t: "22%",
    w: "3.5rem",
    rot: "-8deg",
  },
  {
    icon: "cloud_upload",
    color: "blue",
    l: "65%",
    t: "46%",
    w: "3.5rem",
    rot: "10deg",
  },
  {
    icon: "palette",
    color: "teal",
    l: "79%",
    t: "32%",
    w: "4rem",
    rot: "-12deg",
  },
  {
    icon: "flag",
    color: "green",
    l: "68%",
    t: "72%",
    w: "3.5rem",
    rot: "6deg",
  },
  { color: "purple", l: "16%", t: "52%", w: "1.25rem", rot: "20deg" },
  { color: "blue", l: "29%", t: "62%", w: "1rem", rot: "-16deg" },
  { color: "green", l: "56%", t: "12%", w: "1rem", rot: "30deg" },
  { color: "gold", l: "86%", t: "18%", w: "1.25rem", rot: "-20deg" },
];

const pieceVars = ({ color, t, l, w, rot }: Spot) =>
  ({
    "--t": t,
    "--l": l,
    "--w": w,
    "--rot": rot,
    "--fill": theme.color[color],
    "--dark": theme.color[`${color}Dark` as const],
    "--on": color === "orange" || color === "gold" ? theme.color.ink : theme.color.surface,
  }) as CSSProperties;

export function FinalCta() {
  return (
    <HeroMotion>
      <section aria-labelledby="cta-title">
        <Copy>
          <Text as="h2" id="cta-title" $variant="display">
            Study smarter with Pollen
          </Text>
          <LinkButton as={Link} href="/sign-up" data-variant="primary" data-size="lg">
            Get started
          </LinkButton>
        </Copy>
        <Stage aria-hidden="true">
          <Scene>
            <svg viewBox="0 0 1440 560" preserveAspectRatio="none" focusable="false" aria-hidden="true">
              <path
                fill={theme.color.blue}
                d="M0 250 C160 226 300 236 380 320 C450 400 520 470 720 470 C920 470 990 400 1060 320 C1140 236 1280 226 1440 250 V560 H0 Z"
              />
            </svg>
            {PIECES.map((piece) => (
              <Piece key={`${piece.l}-${piece.t}`} className="fly" style={pieceVars(piece)}>
                {piece.icon ? (
                  <Tile>
                    <Icon name={piece.icon} size="xl" filled />
                  </Tile>
                ) : (
                  <Tile data-gem="" className="twinkle" />
                )}
              </Piece>
            ))}
            <Jar className="jar">
              <svg viewBox="0 0 160 172" focusable="false" aria-hidden="true">
                <ellipse cx="80" cy="164" rx="66" ry="8" fill={theme.color.border} />
                <path
                  d="M14 20 H146 L134 146 Q132 158 120 158 H40 Q28 158 26 146 Z"
                  fill={theme.color.surface}
                  stroke={theme.color.blue}
                  strokeWidth="6"
                  strokeLinejoin="round"
                />
                <rect x="34" y="44" width="10" height="72" rx="5" fill={theme.color.blueTint} />
                <rect x="34" y="124" width="10" height="12" rx="5" fill={theme.color.blueTint} />
                <rect
                  x="8"
                  y="10"
                  width="144"
                  height="22"
                  rx="11"
                  fill={theme.color.blueTint}
                  stroke={theme.color.blue}
                  strokeWidth="6"
                />
              </svg>
              <Buddy>
                <WhyMascot kind="pollen" />
              </Buddy>
            </Jar>
          </Scene>
        </Stage>
      </section>
    </HeroMotion>
  );
}
