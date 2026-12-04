import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { errorMessage } from "@/lib/api";
import { theme } from "@/lib/theme";
import { useResendVerification } from "../_hooks/useMe";

const Box = styled.div`
  display: grid;
  gap: 0.75rem;
  width: 100%;
  padding: 1rem;
  border: ${theme.border} solid ${theme.color.goldDark};
  border-radius: ${theme.radius.md};
  background: ${theme.color.goldTint};
  text-align: left;
`;

const Line = styled(Text)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export function VerifyEmailNotice({ email }: { email: string }) {
  const resend = useResendVerification();
  return (
    <Box>
      <Line $weight="bold">
        <Icon name="warning" filled color="orangeDark" />
        Your email isn't verified yet
      </Line>
      <Text $variant="small" aria-live="polite">
        {resend.isSuccess
          ? `Link sent to ${email}. Check your inbox (and spam).`
          : resend.error
            ? errorMessage(resend.error)
            : "Open the link we emailed you when you signed up."}
      </Text>
      <Button variant="secondary" loading={resend.isPending} onClick={() => resend.mutate()}>
        <Icon name="mail" />
        Send link again
      </Button>
    </Box>
  );
}
