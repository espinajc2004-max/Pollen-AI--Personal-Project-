import styled from "styled-components";
import { ButtonFace } from "@/components/ui/actions/Button";
import { theme } from "@/lib/theme";

export const LinkButton = styled(ButtonFace)`
  color: var(--fg);
  text-decoration: none;

  &[data-size="lg"] {
    min-height: 3rem;
    padding-inline: 1.5rem;

    @media (min-width: 22.5rem) {
      font-size: ${theme.text.lead};
    }
  }
`;
