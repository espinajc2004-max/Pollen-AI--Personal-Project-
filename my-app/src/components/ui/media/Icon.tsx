import styled from "styled-components";
import { theme } from "@/lib/theme";

export const ICON_NAMES = [
  "add",
  "add_column_left",
  "add_column_right",
  "add_row_above",
  "add_row_below",
  "archive",
  "arrow_back",
  "arrow_forward",
  "arrow_upward",
  "bolt",
  "book_2",
  "calendar_month",
  "check",
  "check_circle",
  "checklist",
  "chevron_left",
  "chevron_right",
  "close",
  "cloud_upload",
  "code",
  "code_blocks",
  "content_copy",
  "delete",
  "delete_forever",
  "description",
  "download",
  "drag_indicator",
  "edit",
  "edit_note",
  "emoji_events",
  "error",
  "expand_less",
  "expand_more",
  "favorite",
  "filter_list",
  "flag",
  "format_align_center",
  "format_align_justify",
  "format_align_left",
  "format_align_right",
  "format_bold",
  "format_clear",
  "format_color_text",
  "format_italic",
  "format_list_bulleted",
  "format_list_numbered",
  "format_quote",
  "format_underlined",
  "help",
  "home",
  "info",
  "ink_highlighter",
  "keyboard_double_arrow_left",
  "keyboard_double_arrow_right",
  "link",
  "local_fire_department",
  "lock",
  "logout",
  "mail",
  "menu",
  "menu_book",
  "more_horiz",
  "more_vert",
  "notifications",
  "palette",
  "pause",
  "person",
  "play_arrow",
  "priority_high",
  "quiz",
  "redo",
  "remove",
  "school",
  "search",
  "settings",
  "share",
  "sort",
  "star",
  "strikethrough_s",
  "style",
  "table",
  "table_edit",
  "table_rows",
  "timer",
  "unarchive",
  "undo",
  "upload",
  "visibility",
  "visibility_off",
  "warning",
] as const;

export type IconName = (typeof ICON_NAMES)[number];

export const ICON_FONT_URL = `https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,600,0..1,0&icon_names=${[...ICON_NAMES].sort().join(",")}&display=block`;

const Glyph = styled.span`
  --size: 24px;
  --opsz: 24;
  --fill: 0;

  display: inline-block;
  flex: none;
  width: var(--size);
  height: var(--size);
  overflow: hidden;
  font-family: "Material Symbols Rounded";
  font-size: var(--size);
  font-style: normal;
  font-weight: 600;
  line-height: 1;
  letter-spacing: normal;
  text-transform: none;
  white-space: nowrap;
  direction: ltr;
  font-feature-settings: "liga";
  -webkit-font-smoothing: antialiased;
  font-variation-settings:
    "FILL" var(--fill),
    "wght" 600,
    "GRAD" 0,
    "opsz" var(--opsz);
  user-select: none;
  transition: font-variation-settings 150ms ease;

  &[data-size="sm"] {
    --size: 20px;
    --opsz: 20;
  }

  &[data-size="lg"] {
    --size: 32px;
    --opsz: 32;
  }

  &[data-size="xl"] {
    --size: 48px;
    --opsz: 48;
  }

  &[data-filled] {
    --fill: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

type IconProps = {
  name: IconName;
  size?: "sm" | "md" | "lg" | "xl";
  filled?: boolean;
  color?: keyof typeof theme.color;
  label?: string;
};

export function Icon({ name, size = "md", filled, color, label }: IconProps) {
  return (
    <Glyph
      data-size={size}
      data-filled={filled ? "" : undefined}
      style={color ? { color: theme.color[color] } : undefined}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {name}
    </Glyph>
  );
}
