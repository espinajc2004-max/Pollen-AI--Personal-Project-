import type { IconName } from "@/components/ui/media/Icon";

export const LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: "/dashboard", label: "Dashboard", icon: "home" },
  { href: "/practice/create", label: "Create practice", icon: "quiz" },
  { href: "/practice/library", label: "My practices", icon: "menu_book" },
  { href: "/notebooks", label: "Notebooks", icon: "book_2" },
  { href: "/schedule", label: "Schedule", icon: "calendar_month" },
];

export const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);
