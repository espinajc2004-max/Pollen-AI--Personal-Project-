import { useId } from "react";
import styled, { keyframes } from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import { Spinner } from "./Spinner";

const slide = keyframes`
  from {
    background-position: -50% 0;
  }
  to {
    background-position: 150% 0;
  }
`;

const Wrap = styled.div`
  --fill: ${theme.color.blue};
  --tint: ${theme.color.blueTint};
  --text: ${theme.color.blueDark};
  --on-fill: ${theme.color.surface};
  --track: color-mix(in srgb, var(--fill) 22%, ${theme.color.surface});

  display: grid;
  gap: 10px;

  &[data-variant="success"] {
    --fill: ${theme.color.green};
    --tint: ${theme.color.greenTint};
    --text: ${theme.color.greenDark};
  }

  &[data-variant="reward"] {
    --fill: ${theme.color.gold};
    --tint: ${theme.color.goldTint};
    --text: ${theme.color.ink};
    --on-fill: ${theme.color.ink};
  }

  &[data-variant="error"] {
    --fill: ${theme.color.pink};
    --tint: ${theme.color.pinkTint};
    --text: ${theme.color.pinkDark};
  }
`;

const Head = styled.div`
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 10px;
  color: ${theme.color.ink};
  font-weight: ${theme.weight.bold};

  &[data-hidden] {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

const Badge = styled.span`
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: ${theme.radius.pill};
  background: var(--fill);
  color: var(--on-fill);
`;

const Chip = styled.span`
  padding: 2px 10px;
  border-radius: ${theme.radius.pill};
  background: var(--tint);
  color: var(--text);
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
`;

const Bar = styled.progress`
  display: block;
  width: 100%;
  height: 18px;
  appearance: none;
  overflow: hidden;
  border: 0;
  border-radius: ${theme.radius.pill};
  background: var(--track);
  color: var(--fill);

  &::-webkit-progress-bar {
    border-radius: ${theme.radius.pill};
    background: var(--track);
  }

  &::-webkit-progress-value {
    border-radius: ${theme.radius.pill};
    background: var(--fill);
    transition: inline-size 300ms ease;
  }

  &::-moz-progress-bar {
    border-radius: ${theme.radius.pill};
    background: var(--fill);
  }

  &:indeterminate {
    background: linear-gradient(var(--fill), var(--fill)) no-repeat var(--track);
    background-size: 40% 100%;
    animation: ${slide} 1.2s ease-in-out infinite;
  }

  &:indeterminate::-webkit-progress-bar {
    background: transparent;
  }

  &:indeterminate::-moz-progress-bar {
    background: transparent;
  }

  @media (prefers-reduced-motion: reduce) {
    &::-webkit-progress-value {
      transition: none;
    }

    &:indeterminate {
      animation-duration: 3s;
    }
  }
`;

const icons: Record<ProgressVariant, IconName> = {
  primary: "flag",
  success: "check",
  reward: "star",
  error: "priority_high",
};

export type ProgressVariant = "primary" | "success" | "reward" | "error";

type ProgressProps = {
  label: string;
  value?: number;
  max?: number;
  variant?: ProgressVariant;
  showValue?: boolean;
  hideLabel?: boolean;
};

export function Progress({ label, value, max = 100, variant = "primary", showValue = true, hideLabel }: ProgressProps) {
  const id = useId();
  const loading = value === undefined;
  const clamped = loading ? 0 : Math.min(Math.max(value, 0), max);
  const valueText = loading ? "Loading" : max === 100 ? `${Math.round(clamped)}%` : `${clamped} / ${max}`;

  return (
    <Wrap data-variant={variant}>
      <Head data-hidden={hideLabel ? "" : undefined}>
        <Badge aria-hidden="true">
          {loading ? <Spinner size="sm" decorative /> : <Icon name={icons[variant]} size="sm" filled />}
        </Badge>
        <label htmlFor={id}>{label}</label>
        {showValue && <Chip aria-hidden="true">{valueText}</Chip>}
      </Head>
      <Bar id={id} value={value} max={max} />
    </Wrap>
  );
}
