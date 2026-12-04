import { Arimo, Caveat, Inter, Lora, Tinos } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--note-font-inter",
  display: "swap",
  preload: false,
});
const arimo = Arimo({
  subsets: ["latin"],
  variable: "--note-font-arimo",
  display: "swap",
  preload: false,
});
const tinos = Tinos({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--note-font-tinos",
  display: "swap",
  preload: false,
});
const lora = Lora({
  subsets: ["latin"],
  variable: "--note-font-lora",
  display: "swap",
  preload: false,
});
const caveat = Caveat({
  subsets: ["latin"],
  variable: "--note-font-caveat",
  display: "swap",
  preload: false,
});

export const noteFontVariables = [inter, arimo, tinos, lora, caveat].map((font) => font.variable).join(" ");
