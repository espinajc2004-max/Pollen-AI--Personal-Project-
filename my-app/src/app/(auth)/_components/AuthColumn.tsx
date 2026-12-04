import styled from "styled-components";

export const AuthColumn = styled.div`
  display: grid;
  gap: 1.5rem;
  width: 100%;
  max-width: 27.5rem;

  @media (min-width: 48rem) {
    gap: 2rem;
    align-self: center;
  }
`;
