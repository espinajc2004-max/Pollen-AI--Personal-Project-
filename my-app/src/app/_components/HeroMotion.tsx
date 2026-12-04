"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { type ReactNode, useRef } from "react";

gsap.registerPlugin(useGSAP, MotionPathPlugin);

const START = 1.9;

const BEE_LOOP = [
  { x: 0, y: 0 },
  { x: -36, y: 22 },
  { x: -76, y: 4 },
  { x: -40, y: -18 },
  { x: 0, y: 0 },
  { x: 30, y: 22 },
  { x: 52, y: 2 },
  { x: 28, y: -18 },
  { x: 0, y: 0 },
];

function hopOf(body: Element) {
  const legs = body.querySelectorAll(".leg");
  return gsap
    .timeline({ paused: true })
    .to(body, {
      scaleX: 1.08,
      scaleY: 0.88,
      duration: 0.16,
      ease: "power2.out",
    })
    .to(body, {
      y: -28,
      scaleX: 0.94,
      scaleY: 1.08,
      duration: 0.3,
      ease: "power2.out",
    })
    .to(legs, { rotation: (i) => (i ? -16 : 16), duration: 0.3, ease: "power2.out" }, "<")
    .to(body, { y: 0, scaleX: 1, scaleY: 1, duration: 0.24, ease: "power2.in" })
    .to(legs, { rotation: 0, duration: 0.24, ease: "power2.in" }, "<")
    .to(body, { scaleX: 1.1, scaleY: 0.9, duration: 0.1, ease: "power1.out" })
    .to(body, {
      scaleX: 1,
      scaleY: 1,
      duration: 0.7,
      ease: "elastic.out(1, 0.35)",
    });
}

export function HeroMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia(root);
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          fine: "(pointer: fine)",
        },
        (ctx) => {
          if (!ctx.conditions?.motion) return;
          const q = gsap.utils.selector(root);
          const rnd = gsap.utils.random;
          const loops: gsap.core.Animation[] = [];
          const loop = (a: gsap.core.Animation) => loops.push(a);
          const cleanups: (() => void)[] = [];

          for (const limb of q(".arm, .leg") as unknown as SVGGElement[])
            gsap.set(limb, { svgOrigin: limb.dataset.pivot });

          const wobbles = q(".wobble");
          const buddies = wobbles.filter((g) => g.querySelector(".leg"));
          const things = wobbles.filter((g) => !g.querySelector(".leg, .bee"));

          buddies.forEach((body, i) => {
            gsap.set(body, { transformOrigin: "50% 100%", rotation: -1.5 });
            loop(
              gsap.to(body, {
                rotation: 1.5,
                duration: rnd(2.2, 3.2),
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
              }),
            );

            const hop = hopOf(body);
            const jump = () => hop.isActive() || hop.restart();
            loop(
              gsap.to(
                {},
                {
                  duration: rnd(6, 10),
                  repeat: -1,
                  delay: START + i * 0.25,
                  onStart: jump,
                  onRepeat: jump,
                },
              ),
            );
            body.addEventListener("pointerenter", jump);
            cleanups.push(() => body.removeEventListener("pointerenter", jump));
          });

          for (const thing of things) {
            gsap.set(thing, { transformOrigin: "50% 50%", rotation: -3 });
            loop(
              gsap.to(thing, {
                rotation: 3,
                duration: rnd(1.8, 2.8),
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
              }),
            );
          }

          for (const arm of q(".arm") as unknown as SVGGElement[]) {
            const swing = Number(arm.dataset.swing);
            if (swing) {
              loop(
                gsap
                  .timeline({
                    repeat: -1,
                    repeatDelay: rnd(2.5, 4.5),
                    delay: START + 0.8,
                  })
                  .to(arm, {
                    rotation: -swing,
                    duration: 0.2,
                    ease: "sine.inOut",
                  })
                  .to(arm, {
                    rotation: swing,
                    duration: 0.2,
                    ease: "sine.inOut",
                    yoyo: true,
                    repeat: 3,
                  })
                  .to(arm, { rotation: 0, duration: 0.5, ease: "back.out(2)" }),
              );
            } else {
              loop(
                gsap.to(arm, {
                  rotation: rnd([-6, -4, 4, 6]),
                  duration: rnd(1.4, 2.2),
                  ease: "sine.inOut",
                  yoyo: true,
                  repeat: -1,
                }),
              );
            }
          }

          for (const eyes of q(".eyes")) {
            gsap.set(eyes, { transformOrigin: "50% 50%" });
            const blink = {
              scaleY: 0.1,
              duration: 0.07,
              ease: "power2.in",
              yoyo: true,
              repeat: 1,
            };
            loop(
              gsap
                .timeline({
                  repeat: -1,
                  repeatDelay: rnd(2, 3),
                  delay: START + rnd(0, 1),
                })
                .to(eyes, blink)
                .to(eyes, blink, `+=${rnd(2, 3)}`)
                .to(eyes, blink, "+=0.12"),
            );
          }

          for (const star of q(".spin")) {
            loop(
              gsap.to(star, {
                rotation: "+=72",
                transformOrigin: "50% 55%",
                duration: 0.9,
                ease: "back.out(2.5)",
                repeat: -1,
                repeatDelay: rnd(2, 5),
                repeatRefresh: true,
                delay: START + rnd(0, 2),
              }),
            );
          }

          for (const sparkle of q(".twinkle")) {
            loop(
              gsap.to(sparkle, {
                scale: 0.4,
                rotation: 45,
                transformOrigin: "50% 50%",
                duration: rnd(0.8, 1.4),
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
                delay: START + rnd(0, 1.5),
              }),
            );
          }

          const wings = q(".wings");
          const bee = q(".bee");
          if (wings.length)
            loop(
              gsap.to(wings, {
                scaleY: 0.35,
                transformOrigin: "50% 100%",
                duration: 0.06,
                ease: "none",
                yoyo: true,
                repeat: -1,
              }),
            );
          if (bee.length) {
            loop(
              gsap.to(bee, {
                motionPath: { path: BEE_LOOP, curviness: 1.4 },
                duration: 6,
                ease: "none",
                repeat: -1,
                delay: START,
              }),
            );
            loop(
              gsap.to(bee, {
                rotation: 10,
                transformOrigin: "50% 50%",
                duration: 0.75,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
              }),
            );
          }

          if (ctx.conditions?.fine) {
            const lookers = q(".eyes").map((el) => ({
              el,
              x: gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" }),
              y: gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" }),
            }));
            const look = (e: PointerEvent) => {
              for (const { el, x, y } of lookers) {
                const box = el.getBoundingClientRect();
                const dx = e.clientX - (box.left + box.width / 2);
                const dy = e.clientY - (box.top + box.height / 2);
                const far = Math.hypot(dx, dy) || 1;
                const k = (Math.min(far / 400, 1) * 5) / far;
                x(dx * k);
                y(dy * k);
              }
            };
            addEventListener("pointermove", look);
            cleanups.push(() => removeEventListener("pointermove", look));
          }

          const jar = q(".jar")[0] as HTMLElement | undefined;
          const pieces = q(".fly") as HTMLElement[];
          if (jar && pieces.length) {
            const toJar = (el: HTMLElement) => ({
              x: jar.offsetLeft - el.offsetLeft,
              y: jar.offsetTop + jar.offsetHeight / 2 - el.offsetTop,
            });
            const icons = pieces.filter((p) => !p.querySelector(".twinkle"));
            const buddy = jar.querySelector(".wobble");
            const squash = () =>
              gsap
                .timeline()
                .to(jar, {
                  scaleX: 1.08,
                  scaleY: 0.9,
                  transformOrigin: "50% 100%",
                  duration: 0.14,
                  ease: "power2.out",
                  yoyo: true,
                  repeat: 1,
                })
                .to(
                  buddy,
                  {
                    y: -16,
                    duration: 0.18,
                    ease: "power2.out",
                    yoyo: true,
                    repeat: 1,
                  },
                  0.1,
                );
            const toss = () => {
              const el = gsap.utils.random(icons);
              if (gsap.isTweening(el)) return;
              const tilt = gsap.getProperty(el, "rotation");
              gsap
                .timeline()
                .to(el, {
                  ...toJar(el),
                  scale: 0.2,
                  rotation: "+=180",
                  duration: 0.45,
                  ease: "power2.in",
                })
                .add(squash())
                .to(
                  el,
                  {
                    x: 0,
                    y: 0,
                    scale: 1,
                    rotation: tilt,
                    duration: 0.8,
                    ease: "back.out(1.6)",
                  },
                  "-=0.2",
                );
            };

            for (const tile of icons.map((p) => p.firstElementChild)) {
              gsap.set(tile, { rotation: -5 });
              loop(
                gsap.to(tile, {
                  rotation: 5,
                  duration: rnd(1.2, 2),
                  ease: "sine.inOut",
                  yoyo: true,
                  repeat: -1,
                }),
              );
            }

            const juggle = gsap.to(
              {},
              {
                duration: rnd(1.5, 2.5),
                repeat: -1,
                repeatRefresh: true,
                onRepeat: toss,
                paused: true,
              },
            );
            const burst = gsap
              .timeline({ paused: true, onComplete: () => loop(juggle.play()) })
              .add(squash())
              .from(
                pieces,
                {
                  x: (_: number, el: HTMLElement) => toJar(el).x,
                  y: (_: number, el: HTMLElement) => toJar(el).y,
                  scale: 0,
                  rotation: -120,
                  duration: 0.9,
                  ease: "back.out(1.4)",
                  stagger: { each: 0.05, from: "random" },
                },
                "-=0.1",
              );
            const io = new IntersectionObserver(
              ([entry]) => {
                if (!entry.isIntersecting) return;
                burst.play();
                io.disconnect();
              },
              { threshold: 0.5 },
            );
            io.observe(jar);
            cleanups.push(() => io.disconnect());
          }

          const section = root.current?.querySelector("section");
          if (section) {
            const io = new IntersectionObserver(([entry]) => {
              for (const a of loops) a.paused(!entry.isIntersecting);
            });
            io.observe(section);
            cleanups.push(() => io.disconnect());
          }

          return () => {
            for (const undo of cleanups) undo();
          };
        },
      );
    },
    { scope: root },
  );

  return (
    <div ref={root} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
