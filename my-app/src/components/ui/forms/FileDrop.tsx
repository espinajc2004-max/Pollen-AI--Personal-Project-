"use client";

import { type ChangeEvent, type ComponentProps, useRef, useState } from "react";
import styled from "styled-components";
import { ButtonFace } from "@/components/ui/actions/Button";
import { theme } from "@/lib/theme";
import { Field, type FieldProps } from "./Field";

const Wrap = styled.div`
  display: grid;
`;

const Zone = styled.div`
  position: relative;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 8px;
  min-height: 200px;
  padding: 32px 24px;
  border: ${theme.border} dashed ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surfaceAlt};
  color: ${theme.color.muted};
  text-align: center;
  transition:
    background 120ms ease,
    border-color 120ms ease;

  &:hover {
    border-color: ${theme.color.blue};
  }

  &:has(input:focus-visible) {
    border-color: ${theme.color.blue};
    outline: 3px solid ${theme.color.blueTint};
  }

  &[data-dragging] {
    border-style: solid;
    border-color: ${theme.color.blue};
    background: ${theme.color.blueTint};
  }

  &:has(input[aria-invalid="true"]) {
    border-color: ${theme.color.pink};
    background: ${theme.color.surface};
  }

  &:has(input:disabled) {
    border-color: ${theme.color.disabled};
    background: ${theme.color.disabled};
    opacity: 0.7;
  }

  &:has(input:disabled) [data-variant] {
    --bg: ${theme.color.disabled};
    --fg: ${theme.color.muted};
    --edge: ${theme.color.disabled};
    --line: transparent;
    box-shadow: none;
    transform: none;
  }

  &[data-compact] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.5rem 0.75rem;
    min-height: 0;
    padding: 0.75rem 1rem;
  }

  &[data-compact] [data-full] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const HiddenInput = styled.input`
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
  }
`;

const IconCircle = styled.span`
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin-bottom: 4px;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.blueTint};
  color: ${theme.color.blueDark};
`;

const Title = styled.p`
  color: ${theme.color.ink};
  font-size: ${theme.text.lead};
  font-weight: ${theme.weight.heavy};
`;

const Small = styled.p`
  font-size: ${theme.text.small};
`;

const Files = styled.ul`
  display: grid;
  gap: 8px;
  padding: 0;
  list-style: none;

  &:not(:empty) {
    margin-top: 12px;
  }
`;

const FileRow = styled.li`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
`;

const TypeBadge = styled.span`
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: ${theme.radius.sm};
  background: ${theme.color.blueTint};
  color: ${theme.color.blueDark};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
`;

const FileText = styled.div`
  flex: 1;
  min-width: 0;
`;

const FileName = styled.p`
  overflow: hidden;
  color: ${theme.color.ink};
  font-weight: ${theme.weight.bold};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const RemoveButton = styled.button`
  display: grid;
  place-items: center;
  flex: none;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.muted};
  cursor: pointer;

  &:hover {
    background: ${theme.color.pinkTint};
    color: ${theme.color.pinkDark};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }
`;

const UploadIcon = () => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 16V4m0 0-5 5m5-5 5 5M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
  </svg>
);

const CloseIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

function matchesAccept(file: File, accept?: string) {
  if (!accept) return true;
  return accept.split(",").some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });
}

function describeAccept(accept: string) {
  const groups: Record<string, string> = {
    image: "Images",
    video: "Videos",
    audio: "Audio",
  };
  return accept
    .split(",")
    .map((raw) => {
      const rule = raw.trim();
      if (rule.startsWith(".")) return rule.slice(1).toUpperCase();
      const [kind, sub] = rule.split("/");
      return sub === "*" ? (groups[kind] ?? kind) : sub.toUpperCase();
    })
    .join(", ");
}

export function formatSize(bytes: number) {
  return bytes < 1_000_000 ? `${Math.ceil(bytes / 1000)} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`;
}

export function extension(name: string) {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1, dot + 5).toUpperCase() : "FILE";
}

export const fileKey = (f: File) => `${f.name}-${f.size}-${f.lastModified}`;

type FileDropProps = Omit<ComponentProps<"input">, "type" | "onChange"> &
  FieldProps & {
    maxSizeMB?: number;
    onFilesChange?: (files: File[]) => void;
    onPick?: (files: File[]) => void;
    compact?: boolean;
  };

export function FileDrop({
  label,
  hint,
  error,
  id,
  accept,
  maxSizeMB,
  multiple,
  disabled,
  onFilesChange,
  onPick,
  compact,
  ...props
}: FileDropProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [problem, setProblem] = useState<string>();

  function commit(next: File[]) {
    if (inputRef.current) {
      const transfer = new DataTransfer();
      for (const f of next) transfer.items.add(f);
      inputRef.current.files = transfer.files;
    }
    setFiles(next);
    onFilesChange?.(next);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setDragging(false);
    const picked = Array.from(e.currentTarget.files ?? []);
    const wrongType = picked.find((f) => !matchesAccept(f, accept));
    const tooBig = maxSizeMB ? picked.find((f) => f.size > maxSizeMB * 1_000_000) : undefined;
    const reason = wrongType
      ? `"${wrongType.name}" isn't an allowed file type.`
      : tooBig
        ? `"${tooBig.name}" is bigger than ${maxSizeMB} MB.`
        : undefined;
    setProblem(reason);

    if (onPick) {
      e.currentTarget.value = "";
      if (!reason) onPick(picked);
      return;
    }
    if (reason) {
      commit(files);
      return;
    }
    if (!multiple) {
      commit(picked);
      return;
    }
    const seen = new Set(files.map(fileKey));
    commit([...files, ...picked.filter((f) => !seen.has(fileKey(f)))]);
  }

  function remove(file: File) {
    setProblem(undefined);
    commit(files.filter((f) => f !== file));
  }

  const limits = [accept && describeAccept(accept), maxSizeMB && `up to ${maxSizeMB} MB`].filter(Boolean).join(" · ");

  return (
    <Field label={label} hint={hint} error={error ?? problem} id={id}>
      {(a11y) => (
        <Wrap>
          <Zone data-dragging={dragging || undefined} data-compact={compact || undefined}>
            <HiddenInput
              {...a11y}
              {...props}
              ref={inputRef}
              type="file"
              accept={accept}
              multiple={multiple}
              disabled={disabled}
              onChange={handleChange}
              onDragEnter={() => setDragging(true)}
              onDragLeave={() => setDragging(false)}
              onDrop={() => setDragging(false)}
            />
            <IconCircle>
              <UploadIcon />
            </IconCircle>
            <Title data-full>{dragging ? "Drop to upload" : `Drag & drop ${multiple ? "files" : "a file"} here`}</Title>
            <Small data-full>or</Small>
            <ButtonFace as="span" data-variant="secondary" aria-hidden="true">
              Browse files
            </ButtonFace>
            {limits && <Small>{limits}</Small>}
          </Zone>

          {!onPick && (
            <Files aria-live="polite">
              {files.map((f) => (
                <FileRow key={fileKey(f)}>
                  <TypeBadge aria-hidden="true">{extension(f.name)}</TypeBadge>
                  <FileText>
                    <FileName title={f.name}>{f.name}</FileName>
                    <Small>{formatSize(f.size)} · Ready to upload</Small>
                  </FileText>
                  {!disabled && (
                    <RemoveButton type="button" aria-label={`Remove ${f.name}`} onClick={() => remove(f)}>
                      <CloseIcon />
                    </RemoveButton>
                  )}
                </FileRow>
              ))}
            </Files>
          )}
        </Wrap>
      )}
    </Field>
  );
}
