"use client";

import { useEffect, useId, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { Progress } from "@/components/ui/feedback/Progress";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";

const STEP_MS = 4000;

const fade = keyframes`
  from { opacity: 0; }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const pulse = keyframes`
  50% { transform: scale(1.06); }
`;

const rise = keyframes`
  from { opacity: 0; transform: translateY(0.5rem); }
`;

const Screen = styled.dialog`
  width: 100vw;
  max-width: none;
  height: 100dvh;
  max-height: none;
  margin: 0;
  padding: 1rem;
  border: 0;
  background: linear-gradient(160deg, ${theme.color.blueTint}, ${theme.color.surface} 60%);
  color: ${theme.color.ink};

  &[open] {
    display: grid;
    place-items: center;
  }

  &:focus {
    outline: none;
  }

  &::backdrop {
    background: ${theme.color.surface};
  }

  @media (prefers-reduced-motion: no-preference) {
    &[open] {
      animation: ${fade} 200ms ease-out both;
    }
  }
`;

const Center = styled.div`
  display: grid;
  justify-items: center;
  gap: 0.75rem;
  width: 100%;
  max-width: 28rem;
  text-align: center;
  overflow-wrap: anywhere;
`;

const Orb = styled.span`
  position: relative;
  display: grid;
  place-items: center;
  width: 6rem;
  height: 6rem;
  margin-bottom: 1rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.blueTint};

  &::before {
    content: "";
    position: absolute;
    inset: -0.5rem;
    border: 3px solid ${theme.color.blueTint};
    border-top-color: ${theme.color.blue};
    border-radius: ${theme.radius.pill};
  }

  @media (prefers-reduced-motion: no-preference) {
    animation: ${pulse} 1.6s ease-in-out infinite;

    &::before {
      animation: ${spin} 1.2s linear infinite;
    }
  }
`;

const Step = styled(Text)`
  min-height: 1.75rem;
  color: ${theme.color.blueDark};

  @media (prefers-reduced-motion: no-preference) {
    animation: ${rise} 300ms ease-out both;
  }
`;

const Bar = styled.div`
  width: 100%;
  margin-block: 0.5rem;
`;

type GeneratingOverlayProps = {
  title: string;
  fileName: string;
  steps: readonly string[];
};

export function GeneratingOverlay({ title, fileName, steps }: GeneratingOverlayProps) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, steps.length - 1)), STEP_MS);
    return () => clearInterval(timer);
  }, [steps.length]);

  return (
    <Screen
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-note`}
      onCancel={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key === "Escape") e.preventDefault();
      }}
      onClose={(e) => e.currentTarget.isConnected && e.currentTarget.showModal()}
    >
      <Center>
        <Orb aria-hidden="true">
          <Icon name="bolt" size="xl" filled color="blueDark" />
        </Orb>
        <Text as="h2" id={`${id}-title`} $variant="h2">
          {title}
        </Text>
        <Text $tone="muted">From {fileName}</Text>
        <Step key={step} $weight="heavy" aria-hidden="true">
          {steps[step]}…
        </Step>
        <Bar>
          <Progress label={title} hideLabel />
        </Bar>
        <Text id={`${id}-note`} $variant="small" $tone="muted">
          This takes up to a minute. Keep this tab open.
        </Text>
      </Center>
    </Screen>
  );
}
