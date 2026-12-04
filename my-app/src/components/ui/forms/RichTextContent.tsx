import styled from "styled-components";
import { theme } from "@/lib/theme";

export const RichTextContent = styled.div`
  min-width: 0;

  .tiptap {
    min-height: 20rem;
    padding: 1.25rem 0 3rem;
    color: ${theme.color.ink};
    font-size: ${theme.text.body};
    line-height: ${theme.leading.body};
    overflow-wrap: anywhere;
    outline: none;

    > * + * {
      margin-top: 0.5rem;
    }

    h1,
    h2,
    h3 {
      margin-top: 1.5rem;
      color: ${theme.color.ink};
      font-weight: ${theme.weight.bold};
      line-height: ${theme.leading.tight};
    }
    h1 {
      font-size: 1.875rem;
    }
    h2 {
      font-size: ${theme.text.h3};
    }
    h3 {
      font-size: ${theme.text.h4};
    }
    > :first-child {
      margin-top: 0;
    }

    ul,
    ol {
      padding-left: 1.5rem;
    }

    ul[data-type="taskList"] {
      padding-left: 0;
      list-style: none;

      li {
        display: flex;
        gap: 0.5rem;
        align-items: flex-start;
      }
      li > label input {
        width: 1.125rem;
        height: 1.125rem;
        margin-top: 0.25rem;
        accent-color: ${theme.color.blue};
      }
      li[data-checked="true"] > div {
        color: ${theme.color.muted};
        text-decoration: line-through;
      }
    }

    blockquote {
      padding: 0 0 0 1rem;
      border-left: 3px solid ${theme.color.ink};
    }

    a {
      color: inherit;
      text-decoration: underline;
      text-decoration-color: ${theme.color.muted};
      text-underline-offset: 2px;
    }

    mark {
      padding: 0 0.125rem;
      border-radius: 0.25rem;
      color: inherit;
    }

    code {
      padding: 0.125rem 0.25rem;
      border-radius: 0.25rem;
      background: ${theme.color.surfaceAlt};
      color: ${theme.color.pinkDark};
      font-family: ${theme.font.mono};
      font-size: 0.875em;
    }

    pre {
      padding: 1rem 1.25rem;
      overflow-x: auto;
      border-radius: 0.25rem;
      background: ${theme.color.surfaceAlt};
      color: ${theme.color.ink};
      font-family: ${theme.font.mono};
      font-size: ${theme.text.small};
      line-height: ${theme.leading.body};

      code {
        padding: 0;
        background: none;
        color: inherit;
        font-size: inherit;
      }
    }

    .tableWrapper {
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }
    th,
    td {
      position: relative;
      min-width: 6rem;
      padding: 0.375rem 0.5rem;
      border: 1px solid ${theme.color.border};
      vertical-align: top;
      text-align: left;
    }
    th {
      background: ${theme.color.surfaceAlt};
      font-weight: ${theme.weight.bold};
    }
    th > p,
    td > p {
      margin: 0;
    }
    .selectedCell::after {
      content: "";
      position: absolute;
      inset: 0;
      background: ${theme.color.blue};
      opacity: 0.12;
      pointer-events: none;
    }

    p.is-editor-empty:first-child::before {
      content: attr(data-placeholder);
      float: left;
      height: 0;
      color: ${theme.color.muted};
      pointer-events: none;
    }
  }
`;
