import type { ReactNode } from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";

export const Card = styled.div`
  overflow: hidden;
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};

  @media (hover: hover) {
    tr:not(:hover, :focus-within) button[aria-haspopup="menu"]:not([aria-expanded="true"]) {
      opacity: 0;
    }
  }

  button[aria-haspopup="menu"] {
    border-color: transparent;
    background: transparent;
    box-shadow: none;
    color: ${theme.color.muted};

    &:hover,
    &[aria-expanded="true"] {
      background: ${theme.color.border};
      color: ${theme.color.ink};
    }

    &:active {
      transform: none;
    }
  }
`;

const Grid = styled.table`
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  color: ${theme.color.ink};

  th,
  td {
    padding: 0.375rem 0.75rem;
    border-bottom: 1px solid ${theme.color.border};
    text-align: left;
    vertical-align: middle;
  }

  td {
    height: 3.5rem;
  }

  @media (min-width: 48rem) {
    th,
    td {
      padding-inline: 1.25rem;
    }
  }

  td[data-muted] {
    color: ${theme.color.muted};
    font-size: ${theme.text.small};
    text-overflow: ellipsis;
  }

  thead th {
    padding-block: 0.75rem;
    background: ${theme.color.surfaceAlt};
    color: ${theme.color.muted};
    font-size: ${theme.text.small};
    font-weight: ${theme.weight.bold};
  }

  tbody > tr:last-of-type > td {
    border-bottom: 0;
  }

  [data-wide] {
    padding: 0;
    overflow: hidden;
    white-space: nowrap;
    visibility: hidden;
  }

  @media (min-width: 48rem) {
    [data-wide] {
      padding: 0.375rem 1.25rem;
      visibility: visible;
    }
  }
`;

const Col = styled.th`
  &[data-col="notes"] {
    width: 4.5rem;

    @media (min-width: 48rem) {
      width: 5.5rem;
    }
  }

  &[data-col="category"] {
    width: 0;

    @media (min-width: 48rem) {
      width: 10rem;
    }
  }

  &[data-col="created"] {
    width: 0;

    @media (min-width: 48rem) {
      width: 9.5rem;
    }
  }

  &[data-col="actions"] {
    width: 4.25rem;

    @media (min-width: 48rem) {
      width: 5.5rem;
    }
  }
`;

const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const Footer = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid ${theme.color.border};
`;

export const tableColumns = (withCategory: boolean) => (withCategory ? 5 : 4);

type NotebookTableProps = {
  withCategory: boolean;
  children: ReactNode;
  footer?: ReactNode;
};

export function NotebookTable({ withCategory, children, footer }: NotebookTableProps) {
  return (
    <Card>
      <Grid>
        <caption>
          <VisuallyHidden>Your notebooks</VisuallyHidden>
        </caption>
        <thead>
          <tr>
            <Col scope="col">Name</Col>
            {withCategory && (
              <Col scope="col" data-col="category" data-wide="">
                Category
              </Col>
            )}
            <Col scope="col" data-col="notes">
              Notes
            </Col>
            <Col scope="col" data-col="created" data-wide="">
              Created
            </Col>
            <Col scope="col" data-col="actions">
              <VisuallyHidden>Options</VisuallyHidden>
            </Col>
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </Grid>
      {footer && <Footer>{footer}</Footer>}
    </Card>
  );
}
