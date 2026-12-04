import type { Metadata } from "next";
import Link from "next/link";
import styled from "styled-components";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { Category, Demo, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Typography",
};

const Specimens = styled.div`
  display: grid;
  gap: 24px;
  margin-top: 16px;

  & > figure {
    padding-bottom: 24px;
    border-bottom: ${theme.border} solid ${theme.color.border};
  }
`;

export default function TypographyPage() {
  return (
    <Section>
      <h2>Typography</h2>
      <Intro>
        Font: Nunito. In pages, write text with <code>Text</code> (<code>src/components/ui/typography/Text.tsx</code>):{" "}
        <code>as</code> picks the element, <code>$variant</code> / <code>$tone</code> / <code>$weight</code> the look.
        Element defaults come from <code>src/lib/GlobalStyles.tsx</code>; sizes are in <code>theme.text</code>.
      </Intro>

      <Category>Text component</Category>
      <Specimens>
        <Demo>
          <Text as="h1">Welcome back.</Text>
          <figcaption>
            <code>{'<Text as="h1">'}</code> · real h1, h1 look
          </figcaption>
        </Demo>
        <Demo>
          <Text as="h2" $variant="h4">
            Your courses
          </Text>
          <figcaption>
            <code>{'<Text as="h2" $variant="h4">'}</code> · h2 for screen readers, looks like h4
          </figcaption>
        </Demo>
        <Demo>
          <Text $variant="lead">Pick up where you left off.</Text>
          <figcaption>
            <code>{'<Text $variant="lead">'}</code> · p, 19px intro text
          </figcaption>
        </Demo>
        <Demo>
          <Text $tone="muted" $weight="semibold">
            Or log in with
          </Text>
          <figcaption>
            <code>{'<Text $tone="muted" $weight="semibold">'}</code> · quiet label
          </figcaption>
        </Demo>
        <Demo>
          <Text as="span" $variant="small" $tone="muted">
            Last updated 2 days ago
          </Text>
          <figcaption>
            <code>{'<Text as="span" $variant="small" $tone="muted">'}</code> · inline note
          </figcaption>
        </Demo>
        <Demo>
          <Text as={Link} href="/components" $variant="small">
            Read the guide
          </Text>
          <figcaption>
            <code>{'<Text as={Link} href="…" $variant="small">'}</code> · a Next Link with the small size
          </figcaption>
        </Demo>
      </Specimens>

      <Category>Headings</Category>
      <Specimens>
        <Demo>
          <h1>Learn something new today</h1>
          <figcaption>
            <code>h1</code> · <code>theme.text.h1</code> · 32–44px, heavy · one per page
          </figcaption>
        </Demo>
        <Demo>
          <h2>Unit 1: Fractions</h2>
          <figcaption>
            <code>h2</code> · <code>theme.text.h2</code> · 26–32px, heavy · page sections
          </figcaption>
        </Demo>
        <Demo>
          <h3>Adding fractions</h3>
          <figcaption>
            <code>h3</code> · <code>theme.text.h3</code> · 24px, heavy · sub-sections, card titles
          </figcaption>
        </Demo>
        <Demo>
          <h4>Example 2</h4>
          <figcaption>
            <code>h4</code> · <code>theme.text.h4</code> · 20px, heavy · small titles
          </figcaption>
        </Demo>
      </Specimens>

      <Category>Text</Category>
      <Specimens>
        <Demo>
          <p>
            A fraction shows part of a whole. The top number is the <strong>numerator</strong> and the bottom number is
            the <strong>denominator</strong>. Read more in the <a href="/components">lesson guide</a>, or type{" "}
            <code>1/2</code> in the answer box.
          </p>
          <figcaption>
            <code>p</code> · 16px, line height 1.6, max 70 characters wide · with <code>strong</code>, <code>a</code>,{" "}
            <code>code</code>
          </figcaption>
        </Demo>
        <Demo>
          <small>Last updated 2 days ago</small>
          <figcaption>
            <code>small</code> · <code>theme.text.small</code> · 14px · notes, dates
          </figcaption>
        </Demo>
      </Specimens>

      <Category>Lists</Category>
      <Specimens>
        <Demo>
          <ul>
            <li>Watch the short video</li>
            <li>Try 5 practice questions</li>
            <li>Take the unit quiz</li>
          </ul>
          <figcaption>
            <code>ul</code> · blue bullets · items in any order
          </figcaption>
        </Demo>
        <Demo>
          <ol>
            <li>Find a common denominator</li>
            <li>Add the numerators</li>
            <li>Simplify the answer</li>
          </ol>
          <figcaption>
            <code>ol</code> · blue numbers · steps in order
          </figcaption>
        </Demo>
      </Specimens>
    </Section>
  );
}
