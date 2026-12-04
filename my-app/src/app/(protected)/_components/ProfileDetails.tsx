import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { fullName, initials, type Me } from "../_hooks/useMe";
import { VerifyEmailNotice } from "./VerifyEmailNotice";

const Profile = styled.div`
  display: grid;
  justify-items: center;
  gap: 0.75rem;
  text-align: center;
`;

const BigAvatar = styled.span`
  display: grid;
  place-items: center;
  width: 4.5rem;
  height: 4.5rem;
  border: ${theme.border} solid ${theme.color.goldDark};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.gold};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.goldDark};
  color: ${theme.color.ink};
  font-size: ${theme.text.h3};
  font-weight: ${theme.weight.heavy};
  line-height: 1;
`;

const Details = styled.dl`
  display: grid;
  gap: 0.75rem;
  width: 100%;
  margin: 0.5rem 0 0;
  padding: 1rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  text-align: left;

  > div {
    display: grid;
    gap: 0.125rem;
  }

  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }
`;

const Notice = styled(Text)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.75rem 1rem;
  border: ${theme.border} solid ${theme.color.green};
  border-radius: ${theme.radius.sm};
  background: ${theme.color.greenTint};
  text-align: left;
`;

const ROWS = [
  ["First name", (me: Me) => me.firstName],
  ["Last name", (me: Me) => me.lastName || "Not set"],
  ["Email", (me: Me) => me.email],
] as const;

export function ProfileDetails({ me, notice }: { me: Me; notice: string }) {
  return (
    <Profile>
      <BigAvatar aria-hidden>{initials(me)}</BigAvatar>
      <Text as="p" $variant="h4" $weight="heavy">
        {fullName(me)}
      </Text>
      {notice && (
        <Notice role="status" $weight="bold">
          <Icon name="check_circle" filled color="greenDark" />
          {notice}
        </Notice>
      )}
      <Details>
        {ROWS.map(([label, value]) => (
          <div key={label}>
            <Text as="dt" $variant="small" $tone="muted" $weight="bold">
              {label}
            </Text>
            <Text as="dd">{value(me)}</Text>
          </div>
        ))}
      </Details>
      {!me.emailVerified && <VerifyEmailNotice email={me.email} />}
    </Profile>
  );
}
