"use client";

import { type MouseEvent, type ReactNode, useEffect, useId, useRef } from "react";
import styled, { keyframes } from "styled-components";
import { iconButtonStyles } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";

const rise = keyframes`
  from {
    opacity: 0;
    transform: translateY(0.5rem) scale(0.98);
  }
`;

const slide = keyframes`
  from {
    transform: translateX(100%);
  }
`;

const fade = keyframes`
  from {
    opacity: 0;
  }
`;

const Dialog = styled.dialog`
  width: calc(100vw - 2rem);
  max-width: 36rem;
  max-height: calc(100dvh - 2rem);
  margin: auto;
  padding: 0;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  color: ${theme.color.ink};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};

  &[data-size="sm"] {
    max-width: 26rem;
  }

  &[data-size="lg"] {
    max-width: 52rem;
  }

  &[open] {
    display: flex;
    flex-direction: column;
  }

  &[data-drawer] {
    width: min(26rem, 100vw);
    max-width: none;
    height: 100dvh;
    max-height: none;
    margin: 0 0 0 auto;
    border-width: 0 0 0 1px;
    border-radius: 0;
    box-shadow: none;
  }

  &::backdrop {
    background: rgb(0 0 0 / 0.45);
  }

  @media (prefers-reduced-motion: no-preference) {
    &[open] {
      animation: ${rise} 220ms ease-out both;
    }

    &[data-drawer][open] {
      animation: ${slide} 220ms ease-out both;
    }

    &::backdrop {
      animation: ${fade} 220ms ease-out both;
    }
  }
`;

const Head = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1.25rem 0.75rem 0 1.25rem;

  > div {
    display: grid;
    gap: 0.25rem;
    flex: 1;
    min-width: 0;
    padding: 0.5rem 0.5rem 0 0;
    overflow-wrap: anywhere;
  }

  [data-centered] > & {
    text-align: center;
  }
`;

const Close = styled.button`
  ${iconButtonStyles}`;

const Body = styled.div`
  flex: 1;
  min-height: 0;
  padding: 1rem 1.25rem 0;
  overflow-y: auto;
`;

const Actions = styled.form`
  display: flex;
  flex-direction: column-reverse;
  gap: 0.75rem;
  padding: 1.5rem 1.25rem 1.25rem;

  > * {
    width: 100%;
  }

  @media (min-width: 30rem) {
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: flex-end;

    > * {
      width: auto;
    }

    [data-centered] > & > * {
      flex: 1 1 0;
    }
  }
`;

type ModalProps = {
  open: boolean;
  onClose: (returnValue: string) => void;
  title: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  dismissible?: boolean;
  actions?: ReactNode;
  centered?: boolean;
  drawer?: boolean;
  children?: ReactNode;
};

export function Modal({
  open,
  onClose,
  title,
  description,
  size = "md",
  dismissible = true,
  actions,
  centered,
  drawer,
  children,
}: ModalProps) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.returnValue = "";
      dialog.showModal();
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function closeOnBackdrop(e: MouseEvent<HTMLDialogElement>) {
    if (!dismissible || e.target !== e.currentTarget) return;
    const box = e.currentTarget.getBoundingClientRect();
    const outside = e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom;
    if (outside) e.currentTarget.close();
  }

  return (
    <Dialog
      ref={ref}
      data-size={size}
      data-centered={centered ? "" : undefined}
      data-drawer={drawer ? "" : undefined}
      role={dismissible ? undefined : "alertdialog"}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      onCancel={(e) => {
        if (!dismissible) e.preventDefault();
      }}
      onClose={(e) => onClose(e.currentTarget.returnValue)}
      onClick={closeOnBackdrop}
    >
      <Head>
        <div>
          <Text as="h2" id={`${id}-title`} $variant="h4">
            {title}
          </Text>
          {description && (
            <Text id={`${id}-description`} $variant="small" $tone="muted">
              {description}
            </Text>
          )}
        </div>
        {dismissible && (
          <Close type="button" aria-label="Close" onClick={() => ref.current?.close()}>
            <Icon name="close" />
          </Close>
        )}
      </Head>
      {children && <Body>{children}</Body>}
      {actions && <Actions method="dialog">{actions}</Actions>}
    </Dialog>
  );
}
