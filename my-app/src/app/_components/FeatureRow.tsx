import type { StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import styled, { keyframes } from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { Container } from "./Container";
import { FeatureMascot, type MascotKind } from "./FeatureMascot";
import { Screenshot } from "./Screenshot";

const Row = styled(Container)`
  display: grid;
  gap: 1.5rem;
  padding-block: 3rem;
  scroll-margin-top: 3rem;

  @media (min-width: 64rem) {
    grid-template-columns: 5fr 7fr;
    align-items: center;
    gap: 4rem;
    padding-block: 4.5rem;
    scroll-margin-top: 2rem;

    &[data-flip] {
      grid-template-columns: 7fr 5fr;
    }

    &[data-flip] > div:first-of-type {
      order: 2;
    }
  }
`;

const Copy = styled.div`
  display: grid;
  justify-items: start;
  gap: 1rem;
  color: var(--dark);
`;

const Label = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.75rem;
  border-radius: ${theme.radius.pill};
  background: var(--tint);
  font-weight: ${theme.weight.heavy};
`;

const AiChip = styled(Label)`
  border: ${theme.border} solid ${theme.color.goldDark};
  background: ${theme.color.gold};
  color: ${theme.color.ink};
`;

const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const Points = styled.ul`
  display: grid;
  gap: 0.75rem;
  padding: 0;
  color: ${theme.color.ink};
  list-style: none;

  li + li {
    margin-top: 0;
  }

  li {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-weight: ${theme.weight.bold};
  }
`;

const Tick = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: ${theme.radius.pill};
  background: var(--fill);
  color: ${theme.color.surface};
`;

const rise = keyframes`
  from { opacity: 0; transform: translateY(2rem) scale(0.97); }
`;

const Stage = styled.div`
  position: relative;
  display: grid;
  grid-template-areas: "shot";
  margin-top: 5.5rem;
  padding: 1rem;
  border-radius: ${theme.radius.md};
  background: var(--tint);

  @media (min-width: 48rem) {
    margin: 0 9rem 0 0;
    padding: 2rem;

    [data-flip] & {
      margin: 0 0 0 9rem;
    }
  }

  @supports (animation-timeline: view()) {
    @media (prefers-reduced-motion: no-preference) {
      animation: ${rise} linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 30%;
    }
  }
`;

const Desktop = styled(Screenshot)`
  grid-area: shot;
  align-self: start;
  justify-self: start;
  width: 84%;

  [data-flip] & {
    justify-self: end;
  }
`;

const Phone = styled(Screenshot)`
  grid-area: shot;
  justify-self: end;
  width: 28%;
  margin-top: 2rem;

  [data-flip] & {
    justify-self: start;
  }
`;

type Tone = "green" | "blue" | "pink";

type FeatureRowProps = {
  id: string;
  tone: Tone;
  icon: IconName;
  label: string;
  title: string;
  text: string;
  points: string[];
  image: StaticImageData;
  alt: string;
  phone: StaticImageData;
  phoneAlt: string;
  flip?: boolean;
  ai?: boolean;
  mascot: MascotKind;
};

export function FeatureRow({
  id,
  tone,
  icon,
  label,
  title,
  text,
  points,
  image,
  alt,
  phone,
  phoneAlt,
  flip,
  ai,
  mascot,
}: FeatureRowProps) {
  const vars = {
    "--fill": theme.color[tone],
    "--tint": theme.color[`${tone}Tint` as const],
    "--dark": theme.color[`${tone}Dark` as const],
  } as CSSProperties;
  return (
    <Row as="section" id={id} data-flip={flip ? "" : undefined} style={vars}>
      <Copy>
        <Tags>
          <Label>
            <Icon name={icon} size="sm" />
            {label}
          </Label>
          {ai && (
            <AiChip>
              <Icon name="bolt" size="sm" filled />
              AI-powered
            </AiChip>
          )}
        </Tags>
        <Text as="h3" $variant="h2">
          {title}
        </Text>
        <Text $variant="lead" $tone="muted">
          {text}
        </Text>
        <Points>
          {points.map((point) => (
            <li key={point}>
              <Tick>
                <Icon name="check" size="sm" />
              </Tick>
              {point}
            </li>
          ))}
        </Points>
      </Copy>
      <Stage>
        <FeatureMascot kind={mascot} />
        <Desktop src={image} alt={alt} sizes="(min-width: 64rem) 30rem, 78vw" />
        <Phone src={phone} alt={phoneAlt} device="phone" sizes="(min-width: 64rem) 10rem, 26vw" />
      </Stage>
    </Row>
  );
}
