import type { StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import styled from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import dashboardPhone from "../_images/dashboard-phone.jpg";
import notePhone from "../_images/note-phone.jpg";
import quizPhone from "../_images/quiz-phone.jpg";
import schedulePhone from "../_images/schedule-phone.jpg";
import { Container } from "./Container";
import { HeroMotion } from "./HeroMotion";
import { Screenshot } from "./Screenshot";
import { BeePeek, WhyMascot } from "./WhyMascot";

const Band = styled.section`
  position: relative;
  overflow: hidden;
  background: ${theme.color.blueTint};
  scroll-margin-top: 3rem;

  @media (min-width: 64rem) {
    min-height: 48rem;
    scroll-margin-top: 2rem;
  }
`;

const Inner = styled(Container)`
  display: grid;
  justify-items: center;
  gap: 2rem;
  padding-block: 2.5rem;
  text-align: center;

  > h2,
  > ul {
    position: relative;
  }

  @media (min-width: 64rem) {
    max-width: 38rem;
    padding-block: 5rem;
  }
`;

const Scene = styled.div`
  position: relative;
  width: 100%;
  max-width: 28rem;
  aspect-ratio: 4 / 3;

  @media (min-width: 64rem) {
    position: absolute;
    inset: 0;
    max-width: none;
    aspect-ratio: auto;
    pointer-events: none;
  }
`;

const Piece = styled.div`
  position: absolute;
  left: var(--ml);
  top: var(--mt);
  width: var(--mw);
  rotate: var(--mrot, var(--rot));

  &[data-desk] {
    display: none;
  }

  @media (min-width: 64rem) {
    left: var(--dl);
    top: var(--dt);
    width: var(--dw);
    rotate: var(--rot);

    &[data-desk] {
      display: block;
    }
  }

  figure[data-device] {
    box-shadow: 0.375rem 0.5rem 0 ${theme.color.blueDark};
  }

  > svg {
    right: auto;
    left: 50%;
    width: 80%;
    translate: -50% 15.2%;
  }
`;

export const Tile = styled.span`
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  border-radius: ${theme.radius.md};
  background: var(--fill);
  box-shadow: 0 0.375rem 0 var(--dark);
  color: var(--on);

  &[data-gem] {
    border-radius: ${theme.radius.sm};
    box-shadow: 0 ${theme.edge} 0 var(--dark);
  }
`;

type Spot = { l: string; t: string; w: string; r?: string };
type Color = "blue" | "green" | "pink" | "purple" | "orange" | "gold" | "teal";

type Item = { m?: Spot; d: Spot & { right?: boolean }; rot: string } & (
  | { phone: StaticImageData; peek?: "notebook" | "flower" }
  | { icon?: IconName; color: Color }
);

const PHONE = "9.5rem";
const SCENE: Item[] = [
  {
    phone: dashboardPhone,
    m: { l: "36%", t: "2%", w: "28%", r: "-3deg" },
    d: { l: "4%", t: "4%", w: PHONE },
    rot: "-12deg",
  },
  {
    phone: quizPhone,
    peek: "flower",
    m: { l: "1%", t: "14%", w: "28%", r: "-6deg" },
    d: { l: "5%", t: "53%", w: PHONE },
    rot: "9deg",
  },
  {
    phone: notePhone,
    d: { l: "5%", t: "2%", w: PHONE, right: true },
    rot: "12deg",
  },
  {
    phone: schedulePhone,
    peek: "notebook",
    m: { l: "71%", t: "16%", w: "28%", r: "6deg" },
    d: { l: "6%", t: "50%", w: PHONE, right: true },
    rot: "-8deg",
  },
  {
    icon: "quiz",
    color: "green",
    d: { l: "1%", t: "46%", w: "3.5rem" },
    rot: "-10deg",
  },
  {
    icon: "local_fire_department",
    color: "orange",
    d: { l: "13%", t: "42%", w: "3.5rem" },
    rot: "8deg",
  },
  {
    icon: "style",
    color: "blue",
    d: { l: "1%", t: "6%", w: "3.5rem" },
    rot: "12deg",
  },
  {
    icon: "book_2",
    color: "purple",
    d: { l: "1%", t: "44%", w: "4rem", right: true },
    rot: "-12deg",
  },
  {
    icon: "star",
    color: "gold",
    d: { l: "18%", t: "34%", w: "3.5rem", right: true },
    rot: "14deg",
  },
  {
    icon: "favorite",
    color: "pink",
    m: { l: "25%", t: "76%", w: "3.5rem" },
    d: { l: "14%", t: "88%", w: "3.5rem", right: true },
    rot: "-8deg",
  },
  {
    icon: "calendar_month",
    color: "teal",
    d: { l: "16%", t: "88%", w: "3.5rem" },
    rot: "6deg",
  },
  {
    color: "purple",
    m: { l: "62%", t: "86%", w: "1rem" },
    d: { l: "24%", t: "18%", w: "1rem" },
    rot: "20deg",
  },
  {
    color: "blue",
    d: { l: "24%", t: "8%", w: "1.25rem", right: true },
    rot: "-16deg",
  },
  {
    color: "green",
    d: { l: "3%", t: "92%", w: "1rem", right: true },
    rot: "30deg",
  },
];

const onColor = (color: Color) => (color === "orange" || color === "gold" ? theme.color.ink : theme.color.surface);

function pieceVars(item: Item) {
  const { m, d, rot } = item;
  const vars: Record<string, string> = {
    "--dl": d.right ? `calc(100% - ${d.l} - ${d.w})` : d.l,
    "--dt": d.t,
    "--dw": d.w,
    "--rot": rot,
  };
  if (m) Object.assign(vars, { "--ml": m.l, "--mt": m.t, "--mw": m.w }, m.r && { "--mrot": m.r });
  if (!("phone" in item))
    Object.assign(vars, {
      "--fill": theme.color[item.color],
      "--dark": theme.color[`${item.color}Dark` as const],
      "--on": onColor(item.color),
    });
  return vars as CSSProperties;
}

const Reasons = styled.ul`
  display: grid;
  gap: 1rem;
  width: 100%;
  margin-top: 1.5rem;
  padding: 0;
  list-style: none;

  li + li {
    margin-top: 0;
  }

  @media (min-width: 64rem) {
    margin-top: 3rem;
  }
`;

const Card = styled.li`
  position: relative;
  display: grid;
  gap: 1rem;
  padding: 1.5rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  text-align: left;

  h3 {
    color: var(--dark);
  }

  @media (min-width: 40rem) {
    grid-template-columns: auto 1fr;
    align-items: start;
  }
`;

const Head = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;

  @media (min-width: 40rem) {
    display: contents;
  }
`;

const Circle = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: ${theme.radius.pill};
  background: var(--fill);
  box-shadow: 0 ${theme.edge} 0 var(--dark);
  color: var(--on);

  @media (min-width: 40rem) {
    grid-row: span 2;
  }
`;

const Points = styled.ul`
  display: grid;
  gap: 0.75rem;
  padding: 0;
  list-style: none;

  li + li {
    margin-top: 0;
  }

  li {
    display: flex;
    gap: 0.5rem;
    color: ${theme.color.muted};
  }

  strong {
    color: ${theme.color.ink};
  }
`;

const CARDS: {
  title: string;
  icon: IconName;
  color: "blue" | "orange" | "pink";
  points: [string, string][];
}[] = [
  {
    title: "Learn from your lessons",
    icon: "school",
    color: "blue",
    points: [
      ["AI that reads your files.", "Quizzes, flashcards and notes come from the PDF you upload."],
      ["Never guess why.", "Every answer shows the page it came from."],
    ],
  },
  {
    title: "Fun like a game",
    icon: "local_fire_department",
    color: "orange",
    points: [
      ["Keep your streak.", "Your activity graph fills up each day you study."],
      ["Beat your score.", "Try again and watch your score climb."],
    ],
  },
  {
    title: "All in one place",
    icon: "calendar_month",
    color: "pink",
    points: [
      ["One home.", "Notes, quizzes, classes and to-dos together."],
      ["On any screen.", "Works on your laptop and your phone."],
    ],
  },
];

export function WhyCards() {
  return (
    <HeroMotion>
      <Band id="why" aria-labelledby="why-title">
        <Inner>
          <Text as="h2" id="why-title">
            Why you'll love studying with Pollen
          </Text>
          <Scene aria-hidden>
            {SCENE.map((item, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: a fixed scene that never reorders
              <Piece key={i} data-desk={item.m ? undefined : ""} style={pieceVars(item)}>
                {"phone" in item ? (
                  <>
                    <Screenshot src={item.phone} alt="" device="phone" sizes="(min-width: 64rem) 10rem, 30vw" />
                    {item.peek && <WhyMascot kind={item.peek} />}
                  </>
                ) : (
                  <Tile data-gem={item.icon ? undefined : ""}>
                    {item.icon && <Icon name={item.icon} size="xl" filled />}
                  </Tile>
                )}
              </Piece>
            ))}
          </Scene>
          <Reasons>
            {CARDS.map(({ title, icon, color, points }, i) => (
              <Card
                key={title}
                style={
                  {
                    "--fill": theme.color[color],
                    "--dark": theme.color[`${color}Dark` as const],
                    "--on": onColor(color),
                  } as CSSProperties
                }
              >
                <Head>
                  <Circle>
                    <Icon name={icon} size="lg" filled />
                  </Circle>
                  <Text as="h3">{title}</Text>
                </Head>
                <Points>
                  {points.map(([bold, rest]) => (
                    <li key={bold}>
                      <Icon name="check_circle" size="sm" color={`${color}Dark` as const} />
                      <span>
                        <strong>{bold}</strong> {rest}
                      </span>
                    </li>
                  ))}
                </Points>
                {i === 0 && (
                  <>
                    <WhyMascot />
                    <BeePeek />
                  </>
                )}
              </Card>
            ))}
          </Reasons>
        </Inner>
      </Band>
    </HeroMotion>
  );
}
