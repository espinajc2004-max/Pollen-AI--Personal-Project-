"use client";

import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Text } from "@/components/ui/typography/Text";

const Main = styled.main`
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 1rem;
  min-height: 100dvh;
  padding: 1rem;
  text-align: center;
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 1rem;
`;

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const { reset } = useQueryErrorResetBoundary();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Main>
      <Text as="h1" $variant="h2">
        Something went wrong
      </Text>
      <Text $tone="muted">We couldn't load this page. Try again in a moment.</Text>
      <Actions>
        <Button
          onClick={() => {
            reset();
            retry();
          }}
        >
          Try again
        </Button>
        <Link href="/">Go to home</Link>
      </Actions>
    </Main>
  );
}
