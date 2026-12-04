"use client";

import Link from "next/link";
import { type KeyboardEvent, type MouseEvent, type ReactNode, type ToggleEvent, useId, useRef, useState } from "react";
import styled from "styled-components";
import { Button, type ButtonVariant } from "@/components/ui/actions/Button";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";

const Menu = styled.div`
  min-width: 220px;
  max-width: min(320px, calc(100vw - 32px));
  padding: 8px;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  color: ${theme.color.ink};

  @supports (position-area: bottom) {
    position: absolute;
    inset: auto;
    margin: 8px 0;
    position-area: bottom span-right;
    position-try-fallbacks: flip-inline;

    &[data-align="end"] {
      position-area: bottom span-left;
    }
  }
`;

const Item = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 44px;
  padding: 10px 12px;
  border: 0;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.ink};
  font: inherit;
  font-weight: ${theme.weight.semibold};
  text-align: left;
  text-decoration: none;
  cursor: pointer;

  &:hover,
  &:focus {
    outline: none;
    background: ${theme.color.surfaceAlt};
  }

  &:focus-visible {
    outline: 2px solid ${theme.color.blueDark};
    outline-offset: -2px;
  }

  & > span:first-child {
    flex: none;
    color: ${theme.color.muted};
  }

  &[data-variant="danger"] {
    color: ${theme.color.pinkDark};
  }

  &[data-variant="danger"] > span:first-child {
    color: ${theme.color.pinkDark};
  }

  &[data-variant="danger"]:hover,
  &[data-variant="danger"]:focus {
    background: ${theme.color.pinkTint};
  }

  &[aria-disabled="true"] {
    color: ${theme.color.muted};
    opacity: 0.55;
    cursor: not-allowed;
  }

  &[aria-disabled="true"]:hover {
    background: transparent;
  }
`;

const Separator = styled.div`
  height: ${theme.border};
  margin: 6px 4px;
  background: ${theme.color.border};
`;

const GroupLabel = styled.div`
  padding: 8px 12px 4px;
  color: ${theme.color.muted};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  letter-spacing: 0.06em;
  text-transform: uppercase;
`;

const IconTrigger = styled(Button)`
  width: 2.75rem;
  padding: 0;
`;

const Chevron = styled.span`
  display: inline-grid;
  transition: transform 120ms ease;

  [aria-expanded="true"] > & {
    transform: rotate(180deg);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

type DropdownMenuProps = {
  label: string;
  variant?: ButtonVariant;
  iconOnly?: boolean;
  align?: "start" | "end";
  children: ReactNode;
};

export function DropdownMenu({ label, variant = "secondary", iconOnly, align = "start", children }: DropdownMenuProps) {
  const id = useId();
  const triggerId = `${id}-trigger`;
  const menuId = `${id}-menu`;
  const anchor = `--menu-${id.replace(/[^\w-]/g, "")}`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const focusLast = useRef(false);
  const [open, setOpen] = useState(false);

  const items = () => [...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];

  function handleToggle(e: ToggleEvent<HTMLDivElement>) {
    const isOpen = e.newState === "open";
    setOpen(isOpen);
    if (isOpen) {
      const overflow = (menuRef.current?.getBoundingClientRect().bottom ?? 0) + 16 - window.innerHeight;
      if (overflow > 0) window.scrollBy({ top: overflow });
      const list = items();
      (focusLast.current ? list[list.length - 1] : list[0])?.focus({
        preventScroll: true,
      });
      focusLast.current = false;
      return;
    }
    const active = document.activeElement;
    if (!active || active === document.body || menuRef.current?.contains(active)) {
      triggerRef.current?.focus();
    }
  }

  function handleTriggerKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    focusLast.current = e.key === "ArrowUp";
    menuRef.current?.showPopover();
  }

  function handleMenuKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLElement);
    const n = list.length;
    const go = (index: number) => {
      e.preventDefault();
      list[(index + n) % n]?.focus();
    };

    if (e.key === "ArrowDown") return go(i + 1);
    if (e.key === "ArrowUp") return go(i - 1);
    if (e.key === "Home") return go(0);
    if (e.key === "End") return go(n - 1);
    if (e.key === "Tab") return menuRef.current?.hidePopover();
    if (e.key === " " && list[i]?.tagName === "A") {
      e.preventDefault();
      return list[i].click();
    }
    if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const key = e.key.toLowerCase();
      const order = [...list.slice(i + 1), ...list.slice(0, i + 1)];
      const match = order.find((el) => el.textContent?.trim().toLowerCase().startsWith(key));
      if (match) {
        e.preventDefault();
        match.focus();
      }
    }
  }

  const triggerProps = {
    id: triggerId,
    ref: triggerRef,
    variant,
    popoverTarget: menuId,
    "aria-haspopup": "menu" as const,
    "aria-expanded": open,
    "aria-controls": menuId,
    style: { anchorName: anchor },
    onKeyDown: handleTriggerKeyDown,
  };

  return (
    <>
      {iconOnly ? (
        <IconTrigger {...triggerProps} aria-label={label}>
          <Icon name="more_vert" />
        </IconTrigger>
      ) : (
        <Button {...triggerProps}>
          {label}
          <Chevron>
            <Icon name="expand_more" size="sm" />
          </Chevron>
        </Button>
      )}
      <Menu
        ref={menuRef}
        id={menuId}
        popover="auto"
        role="menu"
        aria-labelledby={triggerId}
        data-align={align}
        style={{ positionAnchor: anchor }}
        onToggle={handleToggle}
        onKeyDown={handleMenuKeyDown}
      >
        {children}
      </Menu>
    </>
  );
}

type MenuItemProps = {
  children: ReactNode;
  icon?: IconName;
  variant?: "default" | "danger";
  disabled?: boolean;
  onSelect?: () => void;
  href?: string;
};

export function MenuItem({ children, icon, variant = "default", disabled, onSelect, href }: MenuItemProps) {
  function activate(e: MouseEvent<HTMLElement>) {
    if (disabled) {
      e.preventDefault();
      return;
    }
    onSelect?.();
    e.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
  }

  const shared = {
    role: "menuitem",
    tabIndex: -1,
    "data-variant": variant,
    "aria-disabled": disabled || undefined,
    onClick: activate,
  };

  const glyph = icon && <Icon name={icon} size="sm" />;

  return href && !disabled ? (
    <Item as={Link} href={href} {...shared}>
      {glyph}
      {children}
    </Item>
  ) : (
    <Item type="button" {...shared}>
      {glyph}
      {children}
    </Item>
  );
}

export function MenuSeparator() {
  return <Separator role="separator" />;
}

export function MenuGroup({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  return (
    // biome-ignore lint/a11y/useSemanticElements: a group of menu items; fieldset is for form controls
    <div role="group" aria-labelledby={id}>
      <GroupLabel id={id}>{label}</GroupLabel>
      {children}
    </div>
  );
}
