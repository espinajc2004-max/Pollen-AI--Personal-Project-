"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const Art = styled.svg`
  position: absolute;
  right: 1.5rem;
  bottom: calc(100% - 0.25rem);
  width: 5.5rem;
  height: auto;
  overflow: visible;

  [data-flip] & {
    right: auto;
    left: 1.5rem;
  }

  @media (min-width: 48rem) {
    right: auto;
    left: calc(100% + 0.5rem);
    bottom: 0;
    width: 9rem;

    [data-flip] & {
      left: auto;
      right: calc(100% + 0.5rem);
    }
  }

  .blue { fill: ${theme.color.blue}; }
  .blueDark { fill: ${theme.color.blueDark}; }
  .green { fill: ${theme.color.green}; }
  .greenDark { fill: ${theme.color.greenDark}; }
  .pink { fill: ${theme.color.pink}; }
  .pinkDark { fill: ${theme.color.pinkDark}; }
  .gold { fill: ${theme.color.gold}; }
  .ink { fill: ${theme.color.ink}; }
  .white { fill: ${theme.color.surface}; }
  .paper { fill: ${theme.color.surface}; stroke: ${theme.color.border}; stroke-width: 3; }
  .blush { fill: ${theme.color.pink}; opacity: 0.3; }
  .line { fill: none; stroke: ${theme.color.ink}; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; }
  .face { fill: none; stroke: ${theme.color.ink}; stroke-width: 3.5; stroke-linecap: round; }
  .hand { fill: none; stroke: ${theme.color.ink}; stroke-width: 3; stroke-linecap: round; }
  .tick { fill: none; stroke: ${theme.color.green}; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
  .shine { fill: none; stroke: ${theme.color.surface}; stroke-width: 6; stroke-linecap: round; opacity: 0.45; }
  .shadow { fill: ${theme.color.ink}; opacity: 0.12; }
`;

const STAR = "0,-18 4.7,-6.5 17.1,-5.6 7.6,2.5 10.6,14.6 0,8 -10.6,14.6 -7.6,2.5 -17.1,-5.6 -4.7,-6.5";

function Legs({ shoe }: { shoe: string }) {
  return (
    <>
      <g className="leg" data-pivot="66 134">
        <path className="line" d="M66 134 L60 156" />
        <ellipse className={shoe} cx="54" cy="160" rx="12" ry="7" />
      </g>
      <g className="leg" data-pivot="94 134">
        <path className="line" d="M94 134 L100 156" />
        <ellipse className={shoe} cx="106" cy="160" rx="12" ry="7" />
      </g>
    </>
  );
}

function WaveArm({ hand }: { hand: string }) {
  return (
    <g className="arm" data-pivot="32 92" data-swing="16">
      <path className="line" d="M32 92 L12 78 L8 60" />
      <circle className={hand} cx="8" cy="58" r="7" />
    </g>
  );
}

function Face({ x, y }: { x: number; y: number }) {
  return (
    <>
      <g className="eyes">
        <ellipse className="ink" cx={x - 16} cy={y} rx="6" ry="9" />
        <ellipse className="ink" cx={x + 16} cy={y} rx="6" ry="9" />
        <circle className="white" cx={x - 14} cy={y - 4} r="2.5" />
        <circle className="white" cx={x + 18} cy={y - 4} r="2.5" />
        <circle className="white" cx={x - 18} cy={y + 4} r="1.25" />
        <circle className="white" cx={x + 14} cy={y + 4} r="1.25" />
      </g>
      <ellipse className="blush" cx={x - 28} cy={y + 16} rx="7" ry="4.5" />
      <ellipse className="blush" cx={x + 28} cy={y + 16} rx="7" ry="4.5" />
      <path className="face" d={`M${x - 9} ${y + 16} Q${x} ${y + 24} ${x + 9} ${y + 16}`} />
    </>
  );
}

function Quiz() {
  return (
    <>
      <Legs shoe="gold" />
      <WaveArm hand="greenDark" />
      <g className="arm" data-pivot="128 96">
        <path className="line" d="M128 96 L148 110" />
        <circle className="greenDark" cx="150" cy="112" r="7" />
      </g>
      <rect className="greenDark" x="28" y="42" width="104" height="96" rx="24" />
      <rect className="green" x="28" y="36" width="104" height="96" rx="24" />
      <path className="shine" d="M40 72 V62 A14 14 0 0 1 54 48 H62" />
      <Face x={80} y={78} />
      <g className="prop">
        <circle className="paper" cx="128" cy="36" r="16" />
        <path className="tick" d="M120 36 L126 42 L136 30" />
      </g>
    </>
  );
}

function Notebook() {
  return (
    <>
      <Legs shoe="pink" />
      <WaveArm hand="blueDark" />
      <g className="arm" data-pivot="124 84">
        <path className="line" d="M124 84 L144 66 L146 50" />
        <g transform="translate(146 36) scale(0.8)">
          <polygon className="gold prop" points={STAR} />
        </g>
        <circle className="blueDark" cx="146" cy="52" r="7" />
      </g>
      <path className="pink" d="M75 128 H85 V148 L80 143 L75 148Z" />
      <rect className="paper" x="36" y="34" width="96" height="104" rx="20" />
      <rect className="blue" x="28" y="30" width="96" height="104" rx="20" />
      <path className="blueDark" d="M48 30 H60 V134 H48 A20 20 0 0 1 28 114 V50 A20 20 0 0 1 48 30Z" />
      <path className="shine" d="M112 66 V100" />
      <rect className="white" x="70" y="42" width="42" height="14" rx="5" />
      <Face x={90} y={84} />
    </>
  );
}

function Calendar() {
  return (
    <>
      <Legs shoe="blue" />
      <WaveArm hand="pinkDark" />
      <g className="arm" data-pivot="130 98">
        <path className="line" d="M130 98 L146 108" />
        <g className="prop">
          <circle className="gold" cx="152" cy="118" r="14" />
          <circle className="white" cx="152" cy="118" r="9" />
          <path className="hand" d="M152 112 V118 L156 121" />
        </g>
        <circle className="pinkDark" cx="144" cy="107" r="7" />
      </g>
      <rect className="pinkDark" x="28" y="42" width="104" height="96" rx="22" />
      <rect className="paper" x="28" y="36" width="104" height="96" rx="22" />
      <path className="pink" d="M50 36 H110 A22 22 0 0 1 132 58 V64 H28 V58 A22 22 0 0 1 50 36Z" />
      <path className="shine" d="M40 56 A12 12 0 0 1 50 46" />
      <circle className="pink" cx="46" cy="76" r="3" />
      <circle className="blue" cx="114" cy="76" r="3" />
      <circle className="gold" cx="46" cy="120" r="3" />
      <circle className="green" cx="114" cy="120" r="3" />
      <rect className="ink" x="52" y="26" width="8" height="20" rx="4" />
      <rect className="ink" x="100" y="26" width="8" height="20" rx="4" />
      <Face x={80} y={90} />
    </>
  );
}

const BUDDIES = { quiz: Quiz, notebook: Notebook, calendar: Calendar };
export type MascotKind = keyof typeof BUDDIES;

const PROP_MOTION: Record<MascotKind, (prop: Element) => gsap.core.Animation> = {
  quiz: (prop) =>
    gsap.fromTo(
      prop,
      { scale: 0.6 },
      {
        scale: 1,
        transformOrigin: "50% 50%",
        duration: 0.8,
        ease: "elastic.out(1, 0.4)",
        repeat: -1,
        repeatDelay: 3,
      },
    ),
  notebook: (prop) =>
    gsap.to(prop, {
      rotation: "+=72",
      transformOrigin: "50% 55%",
      duration: 0.9,
      ease: "back.out(2.5)",
      repeat: -1,
      repeatDelay: 2.5,
    }),
  calendar: (prop) =>
    gsap
      .timeline({ repeat: -1, repeatDelay: 3 })
      .to(prop, {
        rotation: 14,
        transformOrigin: "50% 50%",
        duration: 0.05,
        ease: "none",
      })
      .to(prop, {
        rotation: -14,
        duration: 0.1,
        ease: "none",
        yoyo: true,
        repeat: 7,
      })
      .to(prop, { rotation: 0, duration: 0.3, ease: "back.out(3)" }),
};

function waddleOf(body: Element, legs: Element[], shadow: Element) {
  const steps = (x: number) =>
    gsap
      .timeline()
      .to([body, shadow], { x, duration: 0.6, ease: "sine.inOut" })
      .to(
        legs,
        {
          rotation: x < 0 ? -14 : 14,
          duration: 0.15,
          ease: "sine.inOut",
          yoyo: true,
          repeat: 1,
          stagger: 0.15,
        },
        "<",
      );
  return gsap.timeline({ paused: true }).add(steps(16)).add(steps(-16)).add(steps(0));
}

export function FeatureMascot({ kind }: { kind: MascotKind }) {
  const root = useRef<SVGSVGElement>(null);
  const Buddy = BUDDIES[kind];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const svg = root.current;
        if (!svg) return;
        const q = gsap.utils.selector(svg);
        const rnd = gsap.utils.random;
        const body = q(".buddy")[0];
        const waddle = waddleOf(body, q(".leg"), q(".shadow")[0]);
        const walk = () => waddle.isActive() || waddle.restart();

        for (const limb of q(".arm, .leg") as unknown as SVGGElement[])
          gsap.set(limb, { svgOrigin: limb.dataset.pivot });
        gsap.set(body, { transformOrigin: "50% 100%" });

        const loops: gsap.core.Animation[] = [
          gsap.fromTo(
            body,
            { rotation: -2 },
            {
              rotation: 2,
              duration: rnd(2.2, 3),
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
            },
          ),
          gsap.to({}, { duration: rnd(5, 8), repeat: -1, onRepeat: walk }),
          gsap
            .timeline({ repeat: -1, repeatDelay: rnd(2, 3) })
            .to(q(".eyes"), {
              scaleY: 0.1,
              transformOrigin: "50% 50%",
              duration: 0.07,
              ease: "power2.in",
              yoyo: true,
              repeat: 1,
            })
            .to(
              q(".eyes"),
              {
                scaleY: 0.1,
                duration: 0.07,
                ease: "power2.in",
                yoyo: true,
                repeat: 1,
              },
              "+=0.12",
            ),
          gsap
            .timeline({ repeat: -1, repeatDelay: rnd(3, 5), delay: 1.2 })
            .to(q("[data-swing]"), {
              rotation: -16,
              duration: 0.2,
              ease: "sine.inOut",
            })
            .to(q("[data-swing]"), {
              rotation: 16,
              duration: 0.2,
              ease: "sine.inOut",
              yoyo: true,
              repeat: 3,
            })
            .to(q("[data-swing]"), {
              rotation: 0,
              duration: 0.5,
              ease: "back.out(2)",
            }),
          PROP_MOTION[kind](q(".prop")[0]).delay(1.6),
        ];
        for (const a of loops) a.pause();

        const hello = gsap
          .timeline({ paused: true })
          .from(body, { scale: 0, duration: 0.7, ease: "back.out(2)" })
          .call(walk);
        ScrollTrigger.create({
          trigger: svg,
          start: "top 90%",
          once: true,
          onEnter: () => hello.play(),
        });
        ScrollTrigger.create({
          trigger: svg,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            for (const a of loops) a.paused(!self.isActive);
          },
        });

        svg.addEventListener("pointerenter", walk);
        return () => svg.removeEventListener("pointerenter", walk);
      });
    },
    { scope: root },
  );

  return (
    <Art ref={root} viewBox="0 0 160 168" aria-hidden="true" focusable="false">
      <ellipse className="shadow" cx="80" cy="164" rx="44" ry="6" />
      <g className="buddy">
        <Buddy />
      </g>
    </Art>
  );
}
