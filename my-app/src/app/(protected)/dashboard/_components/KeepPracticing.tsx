import Link from "next/link";
import styled from "styled-components";
import { ButtonFace } from "@/components/ui/actions/Button";
import { Progress } from "@/components/ui/feedback/Progress";
import { Skeleton } from "@/components/ui/feedback/Skeleton";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import type { Practice } from "../../practice/_hooks/usePractices";
import { CardEmpty, CardLoading, DashboardCard } from "./DashboardCard";

const Last = styled.div`
  display: grid;
  gap: 0.75rem;
`;

const Foot = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.75rem;

  > a {
    text-decoration: none;
  }
`;

const taken = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

export function KeepPracticing({ practices }: { practices: Practice[] | undefined }) {
  return (
    <DashboardCard
      area="practice"
      title="Practice"
      icon="quiz"
      tone="pink"
      more={{ href: "/practice/library", label: "See all" }}
    >
      <Content practices={practices} />
    </DashboardCard>
  );
}

function Content({ practices }: { practices: Practice[] | undefined }) {
  if (!practices) {
    return (
      <CardLoading>
        <Skeleton width="60%" />
        <Skeleton height="1rem" radius="pill" />
        <Skeleton width="8rem" height="2.75rem" />
      </CardLoading>
    );
  }

  const last = practices
    .filter((p) => p.lastTakenAt)
    .sort((a, b) => (b.lastTakenAt ?? "").localeCompare(a.lastTakenAt ?? ""))[0];

  if (!last) {
    return (
      <CardEmpty>
        <Icon name="quiz" size="xl" color="pinkDark" />
        <Text $weight="bold">
          {practices.length
            ? `${practices.length} saved ${practices.length === 1 ? "quiz is" : "quizzes are"} waiting`
            : "No quizzes yet"}
        </Text>
        <Text $variant="small" $tone="muted">
          {practices.length
            ? "Take one and see how much you remember."
            : "Make one from your notes or slides in a minute."}
        </Text>
        <ButtonFace as={Link} href={practices.length ? "/practice/library" : "/practice/create"}>
          {practices.length ? "Take a quiz" : "Create practice"}
        </ButtonFace>
      </CardEmpty>
    );
  }

  const total = last.questions.length;
  const score = last.lastScore ?? 0;

  return (
    <Last>
      <Text as="h3" $variant="body" $weight="heavy">
        {last.title}
      </Text>
      <Progress
        label="Last score"
        value={score}
        max={total}
        showValue
        variant={score === total ? "success" : "primary"}
      />
      <Foot>
        <Text $variant="small" $tone="muted" $weight="bold">
          Taken {taken.format(new Date(last.lastTakenAt ?? last.createdAt))} · {last.attempts}{" "}
          {last.attempts === 1 ? "try" : "tries"}
        </Text>
        <ButtonFace as={Link} href="/practice/library">
          <Icon name="play_arrow" filled />
          Practice again
        </ButtonFace>
      </Foot>
    </Last>
  );
}
