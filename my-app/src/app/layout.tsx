import type { Metadata } from "next";
import { Geist_Mono, Nunito } from "next/font/google";
import { Toaster } from "@/components/ui/feedback/Toast";
import { ICON_FONT_URL } from "@/components/ui/media/Icon";
import { GlobalStyles } from "@/lib/GlobalStyles";
import { QueryProvider } from "@/lib/QueryProvider";
import StyledComponentsRegistry from "@/lib/registry";
import { Splash } from "./_components/Splash";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Pollen", template: "%s | Pollen" },
  description: "Pollen turns your own study files into quizzes, flashcards and notes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} ${geistMono.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={ICON_FONT_URL} precedence="default" />
      </head>
      <body>
        <GlobalStyles />
        <StyledComponentsRegistry>
          <Splash />
          <QueryProvider>
            {children}
            <Toaster />
          </QueryProvider>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
