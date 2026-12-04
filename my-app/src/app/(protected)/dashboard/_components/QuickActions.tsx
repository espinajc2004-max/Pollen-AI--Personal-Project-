import Link from "next/link";
import styled from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";

const Actions = styled.nav`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;

  @media (min-width: 64rem) {
    grid-template-columns: repeat(3, 6.5rem);
  }
`;

const Action = styled(Link)`
  display: grid;
  justify-items: center;
  gap: 0.5rem;
  padding: 0.75rem 0.5rem 0.5rem;
  border: ${theme.border} solid var(--line);
  border-radius: ${theme.radius.md};
  box-shadow: 0 ${theme.edge} 0 var(--edge);
  background: ${theme.color.surface};
  color: var(--text);
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  text-align: center;
  text-decoration: none;
  transition:
    transform 80ms ease,
    box-shadow 80ms ease;

  &:active {
    transform: translateY(${theme.edge});
    box-shadow: none;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const ACTIONS: {
  href: string;
  label: string;
  icon: IconName;
  colors: Record<string, string>;
}[] = [
  {
    href: "/practice/create",
    label: "New quiz",
    icon: "quiz",
    colors: {
      "--line": theme.color.blue,
      "--edge": theme.color.blueDark,
      "--text": theme.color.blueDark,
    },
  },
  {
    href: "/notebooks",
    label: "Write notes",
    icon: "edit_note",
    colors: {
      "--line": theme.color.green,
      "--edge": theme.color.greenDark,
      "--text": theme.color.greenDark,
    },
  },
  {
    href: "/schedule",
    label: "My week",
    icon: "calendar_month",
    colors: {
      "--line": theme.color.pink,
      "--edge": theme.color.pinkDark,
      "--text": theme.color.pinkDark,
    },
  },
];

export function QuickActions() {
  return (
    <Actions aria-label="Quick actions">
      {ACTIONS.map((action) => (
        <Action key={action.href} href={action.href} style={action.colors}>
          <Icon name={action.icon} size="lg" filled />
          {action.label}
        </Action>
      ))}
    </Actions>
  );
}
