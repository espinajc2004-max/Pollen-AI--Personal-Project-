import Link from "next/link";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { DropdownMenu, MenuItem, MenuSeparator } from "@/components/ui/overlays/DropdownMenu";
import { theme } from "@/lib/theme";
import type { NotebookSummary } from "../_hooks/useNotebooks";
import { notebookVars } from "./notebookColors";

const Row = styled.tr`
  position: relative;

  &:hover > td {
    background: ${theme.color.surfaceAlt};
  }
`;

const Name = styled.span`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
`;

const Tile = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  background: var(--nb-tint);
  color: var(--nb-text);
`;

const Title = styled(Link)`
  overflow: hidden;
  color: ${theme.color.ink};
  font-weight: ${theme.weight.bold};
  text-decoration: none;
  text-overflow: ellipsis;
  white-space: nowrap;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
  }

  &:focus-visible {
    outline: none;
  }

  &:focus-visible::after {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: -3px;
  }
`;

const Menu = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: flex-end;
`;

const created = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

type NotebookRowProps = {
  notebook: NotebookSummary;
  category?: string;
  onEdit: () => void;
  onDelete: () => void;
};

export function NotebookRow({ notebook, category, onEdit, onDelete }: NotebookRowProps) {
  return (
    <Row style={notebookVars(notebook.color)}>
      <td>
        <Name>
          <Tile aria-hidden="true">
            <Icon name="book_2" size="sm" />
          </Tile>
          <Title href={`/notebooks/${notebook.id}`}>{notebook.title}</Title>
        </Name>
      </td>
      {category !== undefined && (
        <td data-wide="" data-muted="">
          {category}
        </td>
      )}
      <td>{notebook.noteCount}</td>
      <td data-wide="">{created.format(new Date(notebook.createdAt))}</td>
      <td>
        <Menu>
          <DropdownMenu label={`${notebook.title} options`} iconOnly align="end">
            <MenuItem icon="edit" onSelect={onEdit}>
              Edit notebook
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon="delete" variant="danger" onSelect={onDelete}>
              Delete notebook
            </MenuItem>
          </DropdownMenu>
        </Menu>
      </td>
    </Row>
  );
}
