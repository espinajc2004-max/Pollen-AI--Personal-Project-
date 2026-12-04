import type { Metadata } from "next";
import { MathText } from "@/components/ui/typography/MathText";
import { Text } from "@/components/ui/typography/Text";
import { Category, Demo, DemoColumn, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Math text",
};

const EXAMPLES = [
  ["Function", String.raw`Find \(f(2)\) if \(f(x) = x^2 + 3x - 4\).`],
  ["Fraction + root", String.raw`Simplify \(\frac{\sqrt{x^2 + 1}}{2x}\) for \(x > 0\).`],
  ["Quadratic formula", String.raw`\(x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}\)`],
  ["Integral + sum", String.raw`\(\int_0^1 x\,dx = \frac{1}{2}\) and \(\sum_{n=1}^{10} n = 55\)`],
  ["Symbols", String.raw`\(\angle A = 90^\circ\), \(\pi \approx 3.14\), \(A \cap B \neq \emptyset\)`],
] as const;

export default function MathTextPage() {
  return (
    <Section>
      <h2>Math text</h2>
      <Intro>
        <code>src/components/ui/typography/MathText.tsx</code>. Text that may hold math: LaTeX inside{" "}
        <code>{String.raw`\( … \)`}</code> is drawn with KaTeX, the rest stays plain text. The AI writes math this way
        (quiz + flashcards). Put it inside a <code>Text</code>:{" "}
        <code>{"<Text><MathText>{question}</MathText></Text>"}</code>.
      </Intro>

      <Category>Examples</Category>
      <DemoColumn>
        {EXAMPLES.map(([name, text]) => (
          <Demo key={name}>
            <Text $variant="lead">
              <MathText>{text}</MathText>
            </Text>
            <figcaption>
              {name} · <code>{text}</code>
            </figcaption>
          </Demo>
        ))}
      </DemoColumn>

      <Category>Edge cases</Category>
      <DemoColumn>
        <Demo>
          <Text>
            <MathText>A notebook costs $5 and a pen $10.</MathText>
          </Text>
          <figcaption>
            Dollar signs stay text (math uses <code>{String.raw`\( \)`}</code>, never <code>$</code>)
          </figcaption>
        </Demo>
        <Demo>
          <Text>
            <MathText>{String.raw`Broken: \(\frac{1}{\)`}</MathText>
          </Text>
          <figcaption>Bad LaTeX shows its own source in red, never crashes the page</figcaption>
        </Demo>
        <Demo>
          <Text>
            <MathText>{String.raw`Not allowed: \(\href{https://example.com}{click}\)`}</MathText>
          </Text>
          <figcaption>
            Links and HTML commands are off (<code>trust</code> is off): safe on AI text
          </figcaption>
        </Demo>
      </DemoColumn>
    </Section>
  );
}
