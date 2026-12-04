"use client";

import type { ComponentProps } from "react";

export function SmoothLink({ href, onClick, ...props }: ComponentProps<"a">) {
  return (
    <a
      {...props}
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const root = document.documentElement;
        root.style.scrollBehavior = "smooth";
        addEventListener("scrollend", () => root.style.removeProperty("scroll-behavior"), { once: true });
      }}
    />
  );
}
