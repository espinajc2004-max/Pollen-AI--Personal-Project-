import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";

const Head = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  border: ${theme.border} solid ${theme.color.greenTint};
  border-radius: ${theme.radius.md};
  background: ${theme.color.greenTint};
`;

const HeadIcon = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: ${theme.radius.pill};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.ink};
  background: ${theme.color.greenDark};
  color: ${theme.color.surface};
`;

type Props = {
  fromUpload: boolean;
  found: number;
};

export function ClassEditorHead({ fromUpload, found }: Props) {
  return (
    <Head>
      <HeadIcon>
        <Icon name={fromUpload ? "check" : "edit"} size="lg" />
      </HeadIcon>
      <div>
        <Text as="h2" $variant="h3">
          {fromUpload ? `Nice! We found ${found} classes` : "Edit your classes"}
        </Text>
        <Text $variant="small" $tone="muted">
          {fromUpload
            ? "Quick check: compare each one with your schedule and fix anything we misread, then save."
            : "Change, add or remove classes, then save."}{" "}
          A class on MWF is 3 entries, one per day.
        </Text>
      </div>
    </Head>
  );
}
