import { Children, type ComponentProps, isValidElement, type ReactNode } from "react";
import styled, { css } from "styled-components";
import { theme } from "@/lib/theme";

export const TABLE_PAGE_SIZE = 10;

const Card = styled.div`
  overflow: hidden;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
`;

const Scroll = styled.div`
  overflow-x: auto;
`;

const Grid = styled.table`
  --row-h: 56px;

  width: 100%;
  border-collapse: collapse;
  color: ${theme.color.ink};

  @media (max-width: 640px) {
    --row-h: 48px;
  }
`;

const Bar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-top: ${theme.border} solid ${theme.color.border};
  color: ${theme.color.muted};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.bold};
`;

type TableProps = ComponentProps<"table"> & {
  pagination?: ReactNode;
};

export function Table({ pagination, ...props }: TableProps) {
  return (
    <Card>
      <Scroll>
        <Grid {...props} />
      </Scroll>
      {pagination && <Bar>{pagination}</Bar>}
    </Card>
  );
}

export const TableCaption = styled.caption`
  padding: 16px 16px 12px;
  color: ${theme.color.ink};
  font-size: ${theme.text.h4};
  font-weight: ${theme.weight.heavy};
  text-align: left;
`;

export const TableHeader = styled.thead``;

const Tbody = styled.tbody`
  tr:hover > * {
    background: ${theme.color.surfaceAlt};
  }

  tr[data-filler] > td,
  tr[data-filler]:hover > td {
    border-bottom-color: transparent;
    background: transparent;
  }

  tr:last-of-type > * {
    border-bottom: 0;
  }

  th {
    background: transparent;
    color: ${theme.color.ink};
    font-size: ${theme.text.body};
    letter-spacing: normal;
    text-transform: none;
  }
`;

type TableBodyProps = ComponentProps<"tbody"> & {
  minRows?: number;
};

export function TableBody({ minRows = TABLE_PAGE_SIZE, children, ...props }: TableBodyProps) {
  const rows = Children.toArray(children).filter(isValidElement<{ children?: ReactNode }>);
  const fillers = Math.max(0, minRows - rows.length);
  const columns = rows[0]
    ? Children.toArray(rows[0].props.children).reduce<number>(
        (n, cell) => n + (isValidElement<{ colSpan?: number }>(cell) ? (cell.props.colSpan ?? 1) : 0),
        0,
      )
    : 1;

  return (
    <Tbody {...props}>
      {children}
      {Array.from({ length: fillers }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: blank rows have nothing else to key on
        // biome-ignore lint/a11y/noAriaHiddenOnFocusable: a blank filler row has nothing to focus
        <tr key={`filler-${i}`} data-filler="" aria-hidden="true">
          <Td colSpan={Math.max(columns, 1)} />
        </tr>
      ))}
    </Tbody>
  );
}

export const TableFooter = styled.tfoot`
  & > tr > * {
    border-top: ${theme.border} solid ${theme.color.border};
    border-bottom: 0;
    background: ${theme.color.surfaceAlt};
    color: ${theme.color.ink};
    font-size: ${theme.text.body};
    font-weight: ${theme.weight.heavy};
    letter-spacing: normal;
    text-transform: none;
  }
`;

const Row = styled.tr`
  &[data-selected] > *,
  &[data-selected]:hover > * {
    background: ${theme.color.blueTint};
  }
`;

type TableRowProps = ComponentProps<"tr"> & {
  selected?: boolean;
};

export function TableRow({ selected, ...props }: TableRowProps) {
  return <Row data-selected={selected ? "" : undefined} {...props} />;
}

const cellStyles = css`
  height: var(--row-h);
  padding: 14px 16px;
  border-bottom: ${theme.border} solid ${theme.color.border};
  text-align: left;
  vertical-align: middle;
  white-space: nowrap;

  @media (max-width: 640px) {
    padding: 10px 12px;
  }

  &[data-numeric] {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
`;

const Th = styled.th`
  ${cellStyles}
  height: auto;
  padding-block: 12px;
  background: ${theme.color.surfaceAlt};
  color: ${theme.color.muted};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
`;

const Td = styled.td`
  ${cellStyles}
`;

type CellProps = { numeric?: boolean };

export function TableHead({ numeric, scope = "col", ...props }: ComponentProps<"th"> & CellProps) {
  return <Th scope={scope} data-numeric={numeric ? "" : undefined} {...props} />;
}

export function TableCell({ numeric, ...props }: ComponentProps<"td"> & CellProps) {
  return <Td data-numeric={numeric ? "" : undefined} {...props} />;
}

export const TableEmpty = styled.td`
  ${cellStyles}
  color: ${theme.color.muted};
  text-align: center;
`;
