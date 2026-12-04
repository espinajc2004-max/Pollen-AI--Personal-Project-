import { useRouter } from "next/navigation";
import { useState } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { Modal } from "@/components/ui/overlays/Modal";
import { Text } from "@/components/ui/typography/Text";
import { errorMessage } from "@/lib/api";
import { theme } from "@/lib/theme";
import { type NewDeck, type NewPractice, useSaveDeck, useSavePractice } from "../../_hooks/usePractices";
import { DIFFICULTIES } from "../schema";
import { pop } from "./motion";

const Trophy = styled.div`
  display: grid;
  place-items: center;
  width: 5rem;
  height: 5rem;
  margin: 0 auto;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.goldTint};
  ${pop}
`;

const Failure = styled(Text)`
  margin-top: 1rem;
  color: ${theme.color.pinkDark};
  text-align: center;
`;

type PracticeReadyProps = {
  made: NewPractice | NewDeck;
  onAnswer: (start: boolean, savedId?: string) => void;
};

export function PracticeReady({ made, onAnswer }: PracticeReadyProps) {
  const router = useRouter();
  const savePractice = useSavePractice();
  const saveDeck = useSaveDeck();
  const quiz = "questions" in made;
  const save = quiz ? savePractice : saveDeck;
  const [choice, setChoice] = useState<"save" | "start">();

  function keep(start: boolean) {
    setChoice(start ? "start" : "save");
    const saved = {
      onSuccess: ({ id }: { id: string }) => {
        onAnswer(start, id);
        if (!start) router.push("/practice/library");
      },
    };
    if (quiz) savePractice.mutate(made, saved);
    else saveDeck.mutate(made, saved);
  }

  return (
    <Modal
      open
      size="sm"
      centered
      dismissible={false}
      title={quiz ? "Your practice test is ready!" : "Your flashcards are ready!"}
      description={
        quiz
          ? `${made.questions.length} ${DIFFICULTIES[made.difficulty].toLowerCase()} questions. Start now, or save it and take it later.`
          : `${made.cards.length} cards. Study them now, or save them for later.`
      }
      onClose={() => onAnswer(true)}
      actions={
        <>
          <Button
            variant="secondary"
            loading={save.isPending && choice === "save"}
            disabled={save.isPending}
            onClick={() => keep(false)}
          >
            Save for later
          </Button>
          <Button
            loading={save.isPending && choice === "start"}
            disabled={save.isPending}
            onClick={() => keep(true)}
            data-autofocus
          >
            {quiz ? "Start now" : "Study now"}
          </Button>
        </>
      }
    >
      <Trophy>
        <Icon name="emoji_events" size="xl" color="goldDark" filled />
      </Trophy>
      <Failure role="alert" $variant="small" $weight="bold">
        {save.error && `Couldn't save it. ${errorMessage(save.error)}`}
      </Failure>
    </Modal>
  );
}
