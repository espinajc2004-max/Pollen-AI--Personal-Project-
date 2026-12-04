"use client";

import Link from "next/link";
import styled from "styled-components";
import { Button, ButtonFace } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { ApiError, errorMessage } from "@/lib/api";
import { theme } from "@/lib/theme";
import { useVerifyEmail } from "../_hooks/useVerifyEmail";

const Card = styled.div`
  display: grid;
  gap: 1rem;
  padding: 1.25rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  text-align: center;
`;

const Title = styled(Text)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
`;

const Wide = styled(Button)`
  width: 100%;
`;

const WideLink = styled(ButtonFace)`
  width: 100%;
`;

export function VerifyEmailCard() {
  const verify = useVerifyEmail();
  const dead = verify.error instanceof ApiError && verify.error.status === 400;

  if (verify.isSuccess) {
    return (
      <Card role="status">
        <Title as="h2" $variant="h4">
          <Icon name="check_circle" filled color="greenDark" />
          Email confirmed!
        </Title>
        <Text>Your email address is verified. You're all set.</Text>
        <WideLink as={Link} href="/dashboard">
          Go to my dashboard
        </WideLink>
      </Card>
    );
  }

  return (
    <Card>
      {verify.error && (
        <Title role="alert" $weight="bold">
          <Icon name="error" filled color="pinkDark" />
          {dead ? "This link has expired or was already used." : errorMessage(verify.error)}
        </Title>
      )}
      {dead && <Text>Log in, open your profile and send a new link.</Text>}
      <Wide
        loading={verify.isPending}
        onClick={() => verify.mutate(new URLSearchParams(window.location.search).get("token") ?? "")}
      >
        <Icon name="mail" />
        Confirm my email
      </Wide>
    </Card>
  );
}
