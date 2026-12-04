import styled from "styled-components";
import { theme } from "@/lib/theme";

export const Main = styled.main`
  max-width: 960px;
  margin: 0 auto;
  padding: 48px 16px;
`;

export const Intro = styled.p`
  margin-top: 8px;
  color: ${theme.color.muted};
`;

export const Section = styled.section`
  margin-top: 32px;
`;

export const Category = styled.h3`
  margin-top: 32px;
`;

export const Demos = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  margin-top: 16px;
`;

export const DemoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
  margin-top: 16px;

  & > figure {
    justify-items: stretch;
  }
`;

export const DemoColumn = styled.div`
  display: grid;
  gap: 32px;
  max-width: 640px;
  margin-top: 16px;

  & > figure {
    justify-items: stretch;
  }
`;

export const DemoWide = styled.div`
  --wide: min(1200px, calc(100vw - 32px));

  display: grid;
  gap: 32px;
  width: var(--wide);
  margin-top: 16px;
  margin-inline: calc((100% - var(--wide)) / 2);
`;

export const Demo = styled.figure`
  display: grid;
  justify-items: start;
  align-content: start;
  gap: 12px;

  figcaption {
    color: ${theme.color.muted};
    font-size: ${theme.text.small};
  }
`;
