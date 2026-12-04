"use client";

import { usePathname } from "next/navigation";
import { Text } from "@/components/ui/typography/Text";
import { isActive, LINKS } from "./links";

export function PageTitle() {
  const pathname = usePathname();
  const page = LINKS.find((link) => isActive(pathname, link.href));

  return (
    <Text as="h1" $variant="h4">
      {page?.label ?? "Pollen"}
    </Text>
  );
}
