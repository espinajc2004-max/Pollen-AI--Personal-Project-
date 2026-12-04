"use client";

import { GlobalStyles } from "@/lib/GlobalStyles";
import { QueryProvider } from "@/lib/QueryProvider";
import StyledComponentsRegistry from "@/lib/registry";
import ErrorPage from "./error";
import "./globals.css";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <title>Something went wrong | Pollen</title>
        <GlobalStyles />
        <StyledComponentsRegistry>
          <QueryProvider>
            <ErrorPage error={error} retry={retry} />
          </QueryProvider>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
