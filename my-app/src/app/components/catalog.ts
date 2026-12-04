export type CatalogItem = {
  name: string;
  href: string;
  file: string;
  about: string;
};

export type CatalogCategory = {
  category: string;
  items: CatalogItem[];
};

export const catalog: CatalogCategory[] = [
  {
    category: "Foundations",
    items: [
      {
        name: "Colors",
        href: "/components/colors",
        file: "src/lib/theme.ts",
        about: "Brand palette and the safe text color on each",
      },
      {
        name: "Typography",
        href: "/components/typography",
        file: "src/components/ui/typography/Text.tsx",
        about: "Text component (as + $variant/$tone/$weight) on top of the GlobalStyles defaults",
      },
      {
        name: "Math text",
        href: "/components/math-text",
        file: "src/components/ui/typography/MathText.tsx",
        about: "Plain text with LaTeX math inside \\( … \\), drawn with KaTeX (quiz + flashcards)",
      },
      {
        name: "Icons",
        href: "/components/icons",
        file: "src/components/ui/media/Icon.tsx",
        about: "Google Material Symbols Rounded, weight 600; outline or filled, theme colors",
      },
    ],
  },
  {
    category: "Actions",
    items: [
      {
        name: "Button",
        href: "/components/button",
        file: "src/components/ui/actions/Button.tsx",
        about: "CRUD + general buttons with the 3D press",
      },
    ],
  },
  {
    category: "Forms",
    items: [
      {
        name: "Input",
        href: "/components/input",
        file: "src/components/ui/forms/Input.tsx",
        about: "Single-line text, any input type; max length + 2 decimals by default",
      },
      {
        name: "Password input",
        href: "/components/password-input",
        file: "src/components/ui/forms/PasswordInput.tsx",
        about: "Password field with a show/hide eye button",
      },
      {
        name: "Textarea",
        href: "/components/textarea",
        file: "src/components/ui/forms/Textarea.tsx",
        about: "Multi-line text",
      },
      {
        name: "Select",
        href: "/components/select",
        file: "src/components/ui/forms/Select.tsx",
        about: "Native dropdown with optional placeholder",
      },
      {
        name: "File drop",
        href: "/components/file-drop",
        file: "src/components/ui/forms/FileDrop.tsx",
        about: "Drag-and-drop or browse, with type and size checks",
      },
      {
        name: "Date picker",
        href: "/components/date-picker",
        file: "src/components/ui/forms/DatePicker.tsx",
        about: "Native date field; click anywhere to open the calendar",
      },
      {
        name: "Rich text editor",
        href: "/components/rich-text-editor",
        file: "src/components/ui/forms/RichTextEditor.tsx",
        about:
          "Notes editor (Tiptap), Word tools in a Notion look: fonts, sizes, colours, highlight, align, lists, tables, code box",
      },
      {
        name: "Mini calendar",
        href: "/components/mini-calendar",
        file: "src/components/ui/forms/MiniCalendar.tsx",
        about: "A few days in a row (‹ Oct 23 … ›) for picking a day close to today",
      },
      {
        name: "Checkbox",
        href: "/components/checkbox",
        file: "src/components/ui/forms/Checkbox.tsx",
        about: "One yes/no choice sent with the form",
      },
      {
        name: "Toggle",
        href: "/components/toggle",
        file: "src/components/ui/forms/Toggle.tsx",
        about: "On/off switch for settings that apply right away",
      },
    ],
  },
  {
    category: "Navigation",
    items: [
      {
        name: "Tabs",
        href: "/components/tabs",
        file: "src/components/ui/navigation/Tabs.tsx",
        about: "Switch between sections of one page; arrow keys move between tabs",
      },
      {
        name: "Pagination",
        href: "/components/pagination",
        file: "src/components/ui/navigation/Pagination.tsx",
        about: "‹ 1 … 4 5 6 … 20 › page buttons; you keep the page in state or the URL",
      },
    ],
  },
  {
    category: "Data",
    items: [
      {
        name: "Table",
        href: "/components/table",
        file: "src/components/ui/data/Table.tsx",
        about: "Header, body, footer, caption parts + a pagination bar; scrolls sideways on phones",
      },
    ],
  },
  {
    category: "Feedback",
    items: [
      {
        name: "Toast",
        href: "/components/toast",
        file: "src/components/ui/feedback/Toast.tsx",
        about: "Success, error and warning messages; call toast.success() anywhere",
      },
      {
        name: "Progress",
        href: "/components/progress",
        file: "src/components/ui/feedback/Progress.tsx",
        about: "Thick rounded bar with a value, or a sliding loading bar when there's none",
      },
      {
        name: "Spinner",
        href: "/components/spinner",
        file: "src/components/ui/feedback/Spinner.tsx",
        about: "Spinning ring for loading; built into Button as `loading`",
      },
      {
        name: "Skeleton",
        href: "/components/skeleton",
        file: "src/components/ui/feedback/Skeleton.tsx",
        about: "Pulsing grey shapes of content that is still loading",
      },
      {
        name: "Generating overlay",
        href: "/components/generating-overlay",
        file: "src/components/ui/feedback/GeneratingOverlay.tsx",
        about: 'Full-screen "AI is writing" wait with a changing step line (quiz, flashcards, notes)',
      },
    ],
  },
  {
    category: "Overlays",
    items: [
      {
        name: "Popover",
        href: "/components/popover",
        file: "src/components/ui/overlays/Popover.tsx",
        about: "Small panel under a button; closes on Esc or outside click",
      },
      {
        name: "Dropdown menu",
        href: "/components/dropdown-menu",
        file: "src/components/ui/overlays/DropdownMenu.tsx",
        about: "List of actions under a button or ⋯ (icons, groups, danger, links); full keyboard",
      },
      {
        name: "Modal",
        href: "/components/modal",
        file: "src/components/ui/overlays/Modal.tsx",
        about:
          "Window over the page (native dialog) for questions, confirms and small forms; `drawer` = panel on the right",
      },
    ],
  },
];
