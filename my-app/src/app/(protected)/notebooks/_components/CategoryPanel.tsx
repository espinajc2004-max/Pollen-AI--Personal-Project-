import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Input } from "@/components/ui/forms/Input";
import { Icon } from "@/components/ui/media/Icon";
import { DropdownMenu, MenuItem, MenuSeparator } from "@/components/ui/overlays/DropdownMenu";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import type { Category } from "../_hooks/useNotebooks";

const Panel = styled.aside`
  display: grid;
  align-content: start;
  gap: 1rem;
  min-width: 0;

  @media (min-width: 64rem) {
    position: sticky;
    top: 1.5rem;
    max-height: calc(100dvh - 7rem);
    padding: 1.25rem;
    border-radius: ${theme.radius.md};
    background: ${theme.color.surfaceAlt};
    overflow: auto;

    input:not(:focus-visible) {
      border-color: ${theme.color.border};
      background-color: ${theme.color.surface};
    }
  }

  input:not(:focus-visible) {
    border-color: transparent;
  }
`;

const Head = styled.div`
  display: none;
  align-items: center;
  justify-content: space-between;

  @media (min-width: 64rem) {
    display: flex;
  }
`;

const List = styled.ul`
  display: flex;
  gap: 0.5rem;
  margin: 0;
  padding: 0 0 0.25rem;
  overflow-x: auto;
  scrollbar-width: none;
  list-style: none;

  > li {
    display: flex;
    flex: none;
    align-items: center;
    margin: 0;
  }

  @media (min-width: 64rem) {
    flex-direction: column;
    gap: 0.25rem;
    padding: 0;
    overflow: visible;

    > li {
      flex: auto;
    }
  }
`;

const Item = styled.button`
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  min-height: 2.75rem;
  padding: 0.5rem 0.875rem;
  border: 1px solid ${theme.color.border};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  color: ${theme.color.ink};
  font: inherit;
  font-weight: ${theme.weight.bold};
  white-space: nowrap;
  cursor: pointer;

  &:hover {
    background: ${theme.color.surfaceAlt};
  }

  &[aria-pressed="true"] {
    border-color: ${theme.color.blueTint};
    background: ${theme.color.blueTint};
    color: ${theme.color.blueDark};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  > span:first-of-type {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (min-width: 64rem) {
    padding: 0.5rem 0.75rem;
    border-color: transparent;
    border-radius: ${theme.radius.sm};
    background: transparent;

    &:hover {
      background: ${theme.color.border};
    }
  }
`;

const Count = styled.span`
  margin-left: auto;
  padding-left: 0.5rem;
  color: ${theme.color.muted};
  font-size: ${theme.text.small};

  [aria-pressed="true"] > & {
    color: ${theme.color.blueDark};
  }
`;

const Menu = styled.span`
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

  @media (min-width: 64rem) {
    @media (hover: hover) {
      li:not(:hover, :focus-within) > & button[aria-haspopup="menu"]:not([aria-expanded="true"]) {
        opacity: 0;
      }
    }
  }
`;

const MenuSpace = styled.span`
  display: none;
  flex: none;
  width: 2.75rem;

  @media (min-width: 64rem) {
    display: block;
  }
`;

const NewCategory = styled(Button)`
  justify-self: start;
  box-shadow: none;

  &:active:not(:disabled) {
    transform: none;
  }
`;

export type CategoryView = string;

type CategoryPanelProps = {
  categories: Category[];
  counts: { all: number; none: number; byCategory: Map<string, number> };
  view: CategoryView;
  onView: (view: CategoryView) => void;
  query: string;
  onQuery: (query: string) => void;
  searchDisabled: boolean;
  categoriesFull: boolean;
  onNewCategory: () => void;
  onRename: (category: Category) => void;
  onDelete: (category: Category) => void;
};

export function CategoryPanel(props: CategoryPanelProps) {
  const { categories, counts, view, onView } = props;
  const item = (key: CategoryView, name: string, count: number) => (
    <Item type="button" aria-pressed={view === key} onClick={() => onView(key)}>
      <span>{name}</span>
      <Count>{count}</Count>
    </Item>
  );

  return (
    <Panel aria-label="Categories">
      <Input
        type="search"
        label="Find a notebook"
        placeholder="Enter a notebook name"
        value={props.query}
        disabled={props.searchDisabled}
        onChange={(e) => props.onQuery(e.target.value)}
      />
      <Head>
        <Text as="h2" $variant="body" $weight="heavy">
          Categories
        </Text>
      </Head>
      <List>
        <li>
          {item("all", "All notebooks", counts.all)}
          <MenuSpace />
        </li>
        {categories.map((category) => (
          <li key={category.id}>
            {item(category.id, category.name, counts.byCategory.get(category.id) ?? 0)}
            <Menu>
              <DropdownMenu label={`${category.name} options`} iconOnly align="end">
                <MenuItem icon="edit" onSelect={() => props.onRename(category)}>
                  Rename category
                </MenuItem>
                <MenuSeparator />
                <MenuItem icon="delete" variant="danger" onSelect={() => props.onDelete(category)}>
                  Delete category
                </MenuItem>
              </DropdownMenu>
            </Menu>
          </li>
        ))}
        {(counts.none > 0 || view === "none") && categories.length > 0 && (
          <li>
            {item("none", "No category", counts.none)}
            <MenuSpace />
          </li>
        )}
      </List>
      <NewCategory variant="secondary" disabled={props.categoriesFull} onClick={props.onNewCategory}>
        <Icon name="add" size="sm" />
        New category
      </NewCategory>
    </Panel>
  );
}
