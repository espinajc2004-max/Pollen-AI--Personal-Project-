"use client";

import styled from "styled-components";
import { toast } from "@/components/ui/feedback/Toast";
import { DropdownMenu, MenuGroup, MenuItem, MenuSeparator } from "@/components/ui/overlays/DropdownMenu";
import { theme } from "@/lib/theme";
import { Demo, Demos } from "../demo";

export function BasicDemo() {
  return (
    <Demo>
      <DropdownMenu label="Lesson options">
        <MenuItem icon="edit" onSelect={() => toast.success("Edit", "Opening the lesson editor.")}>
          Edit
        </MenuItem>
        <MenuItem icon="content_copy" onSelect={() => toast.success("Duplicated", "Copy of Fractions 101 made.")}>
          Duplicate
        </MenuItem>
        <MenuItem icon="share" onSelect={() => toast.success("Link copied", "Share it with your class.")}>
          Share
        </MenuItem>
        <MenuSeparator />
        <MenuItem
          icon="delete"
          variant="danger"
          onSelect={() => toast.warning("Delete", "This would ask to confirm first.")}
        >
          Delete
        </MenuItem>
      </DropdownMenu>
      <figcaption>
        Icons, separator, and a pink <code>{'variant="danger"'}</code> item
      </figcaption>
    </Demo>
  );
}

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: min(420px, 100%);
  padding: 12px 12px 12px 16px;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};

  & > div > p:last-child {
    color: ${theme.color.muted};
    font-size: ${theme.text.small};
  }
`;

export function IconOnlyDemo() {
  return (
    <Demo>
      <Row>
        <div>
          <p>
            <strong>Fractions 101</strong>
          </p>
          <p>Unit 1 · 12 lessons</p>
        </div>
        <DropdownMenu label="Actions for Fractions 101" iconOnly align="end">
          <MenuItem icon="edit" onSelect={() => toast.success("Rename", "Fractions 101")}>
            Rename
          </MenuItem>
          <MenuItem icon="content_copy" onSelect={() => toast.success("Duplicated", "Fractions 101")}>
            Duplicate
          </MenuItem>
          <MenuSeparator />
          <MenuItem icon="delete" variant="danger" onSelect={() => toast.warning("Delete", "Fractions 101")}>
            Delete
          </MenuItem>
        </DropdownMenu>
      </Row>
      <figcaption>
        <code>iconOnly align="end"</code> · ⋯ on a row; menu lines up with the right edge
      </figcaption>
    </Demo>
  );
}

export function GroupsDemo() {
  return (
    <Demo>
      <DropdownMenu label="My account">
        <MenuGroup label="Profile">
          <MenuItem icon="person" href="/components">
            View profile
          </MenuItem>
          <MenuItem icon="settings" onSelect={() => toast.success("Settings")}>
            Settings
          </MenuItem>
        </MenuGroup>
        <MenuGroup label="Support">
          <MenuItem icon="help" disabled>
            Help center (soon)
          </MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem icon="logout" variant="danger" onSelect={() => toast.warning("Log out", "Demo only.")}>
          Log out
        </MenuItem>
      </DropdownMenu>
      <figcaption>
        <code>MenuGroup</code> titles, a link item (<code>href</code>), a <code>disabled</code> item
      </figcaption>
    </Demo>
  );
}

export function TriggerVariantsDemo() {
  return (
    <Demos>
      <Demo>
        <DropdownMenu label="Create" variant="create">
          <MenuItem icon="menu_book" onSelect={() => toast.success("New lesson")}>
            New lesson
          </MenuItem>
          <MenuItem icon="quiz" onSelect={() => toast.success("New quiz")}>
            New quiz
          </MenuItem>
          <MenuItem icon="school" onSelect={() => toast.success("New class")}>
            New class
          </MenuItem>
        </DropdownMenu>
        <figcaption>
          <code>{'variant="create"'}</code> trigger
        </figcaption>
      </Demo>
      <Demo>
        <DropdownMenu label="Sort by" variant="secondary">
          <MenuItem onSelect={() => toast.success("Sorted", "Newest first")}>Newest first</MenuItem>
          <MenuItem onSelect={() => toast.success("Sorted", "Oldest first")}>Oldest first</MenuItem>
          <MenuItem onSelect={() => toast.success("Sorted", "A to Z")}>A to Z</MenuItem>
        </DropdownMenu>
        <figcaption>
          No icons · default <code>secondary</code> trigger
        </figcaption>
      </Demo>
    </Demos>
  );
}
