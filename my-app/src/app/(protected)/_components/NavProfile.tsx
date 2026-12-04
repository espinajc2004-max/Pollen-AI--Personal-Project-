"use client";

import { useState } from "react";
import styled from "styled-components";
import { Spinner } from "@/components/ui/feedback/Spinner";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import { fullName, initials, useMe } from "../_hooks/useMe";
import { reveal } from "./island";
import { ProfileModal } from "./ProfileModal";

const Row = styled.button`
  display: none;

  @media (min-width: 48rem) {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    width: 100%;
    min-height: 3.5rem;
    margin-bottom: 0.5rem;
    padding: 0 0.5rem;
    border: 0;
    border-radius: ${theme.radius.pill};
    background: none;
    color: ${theme.color.surface};
    font: inherit;
    text-align: left;
    cursor: pointer;

    &:hover {
      background: color-mix(in srgb, ${theme.color.surface} 15%, transparent);
    }

    &:focus-visible {
      outline: 3px solid ${theme.color.yellow};
      outline-offset: 2px;
    }

    &:disabled {
      cursor: default;
    }
  }
`;

const Avatar = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.gold};
  box-shadow: 0 0 0 2px ${theme.color.surface};
  color: ${theme.color.ink};
  font-weight: ${theme.weight.heavy};
  line-height: 1;
`;

const Words = styled.span`
  display: grid;
  min-width: 0;
  ${reveal}

  > span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const Name = styled.span`
  font-weight: ${theme.weight.heavy};
  line-height: ${theme.leading.tight};
`;

const Hint = styled.span`
  color: ${theme.color.blueTint};
  font-size: ${theme.text.small};
`;

export function NavProfile() {
  const { data: me, isPending } = useMe();
  const [open, setOpen] = useState(false);

  if (!me) {
    return (
      <Row type="button" disabled>
        <Avatar>{isPending ? <Spinner size="sm" decorative /> : <Icon name="person" />}</Avatar>
        <Words>
          <Name>{isPending ? "Loading…" : "Couldn't load your profile"}</Name>
        </Words>
      </Row>
    );
  }

  return (
    <>
      <Row type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Avatar aria-hidden>{initials(me)}</Avatar>
        <Words>
          <Name>{fullName(me)}</Name>
          <Hint>View profile</Hint>
        </Words>
      </Row>
      <ProfileModal me={me} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
