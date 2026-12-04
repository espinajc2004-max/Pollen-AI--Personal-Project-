import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";

const Actions = styled.div`
  position: sticky;
  bottom: 0;
  display: grid;
  gap: 0.75rem;
  padding: 0.75rem 0;
  border-top: ${theme.border} solid ${theme.color.border};
  background: ${theme.color.surface};

  @media (min-width: 48rem) {
    grid-auto-flow: column;
    justify-content: start;
  }
`;

type Props = {
  fromUpload: boolean;
  saving: boolean;
  full: boolean;
  onAdd: () => void;
  onCancel: () => void;
};

export function ClassEditorActions({ fromUpload, saving, full, onAdd, onCancel }: Props) {
  return (
    <Actions>
      <Button type="submit" variant="create" loading={saving}>
        <Icon name="check" size="sm" />
        {fromUpload ? "Save schedule" : "Save changes"}
      </Button>
      <Button variant="secondary" disabled={full} onClick={onAdd}>
        <Icon name="add" size="sm" />
        Add class
      </Button>
      <Button variant="secondary" onClick={onCancel}>
        Cancel
      </Button>
    </Actions>
  );
}
