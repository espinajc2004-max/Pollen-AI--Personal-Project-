"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { Button, ButtonFace } from "@/components/ui/actions/Button";
import { Select } from "@/components/ui/forms/Select";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { Pagination } from "@/components/ui/navigation/Pagination";
import { DropdownMenu, MenuItem } from "@/components/ui/overlays/DropdownMenu";
import { Modal } from "@/components/ui/overlays/Modal";
import { Text } from "@/components/ui/typography/Text";
import { errorMessage } from "@/lib/api";
import { theme } from "@/lib/theme";
import { Flashcards } from "../../_components/Flashcards";
import { Quiz } from "../../_components/Quiz";
import { QuizResults } from "../../_components/QuizResults";
import { formatDuration, formatFinished } from "../../_components/quizState";
import {
  type Category,
  type Deck,
  type Practice,
  useCategories,
  useDecks,
  useDeleteCategory,
  useDeleteDeck,
  useDeletePractice,
  useMovePractice,
  usePractices,
  useRecordScore,
  useRecordStudy,
} from "../../_hooks/usePractices";
import { DIFFICULTIES } from "../../create/schema";

const ALL = "all";
const NONE = "none";
const DONE = "done";

const KINDS = {
  all: "Quizzes and flashcards",
  quiz: "Quizzes only",
  flashcards: "Flashcards only",
} as const;
type Kind = keyof typeof KINDS;

const MODES = { once: "Locked answers", review: "Change answers" } as const;
const PAGE_SIZE = 10;

const TONES = {
  blue: { bg: theme.color.blueTint, fg: "blueDark" },
  green: { bg: theme.color.greenTint, fg: "greenDark" },
  gold: { bg: theme.color.gold, fg: "ink" },
  pink: { bg: theme.color.pinkTint, fg: "pinkDark" },
  grey: { bg: theme.color.surfaceAlt, fg: "muted" },
} as const;
type Tone = keyof typeof TONES;
const CATEGORY_TONES: Tone[] = ["green", "gold", "pink", "blue"];

const Page = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
  min-width: 0;

  @media (min-width: 64rem) {
    grid-template-columns: 16rem minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
    gap: 2rem;
    height: calc(100dvh - 6.5rem);
  }
`;

const Section = styled.section`
  display: grid;
  align-content: start;
  gap: 0.75rem;
  min-width: 0;

  @media (min-width: 64rem) {
    min-height: 0;
    overflow-y: auto;
  }
`;

const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;

  > div {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
`;

const KindFilter = styled.div`
  && {
    flex: 1 1 100%;
  }

  @media (min-width: 48rem) {
    && {
      flex: 0 0 15rem;
    }
  }
`;

const Tiles = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
  gap: 0.5rem;
  margin: 0;
  padding: 0 0 ${theme.edge};
  list-style: none;

  @media (min-width: 64rem) {
    grid-template-columns: minmax(0, 1fr);
  }

  > li {
    min-width: 0;
    margin: 0;
  }
`;

const Tile = styled.button`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  height: 100%;
  min-height: 2.75rem;
  padding: 0.25rem 0.5rem 0.25rem 0.75rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};

  > span:first-child {
    display: none;
  }

  @media (min-width: 64rem) {
    padding: 0.5rem 0.75rem 0.5rem 0.5rem;

    > span:first-child {
      display: grid;
    }
  }
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  color: ${theme.color.ink};
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 100ms ease, box-shadow 100ms ease;

  &:hover {
    background: ${theme.color.surfaceAlt};
  }

  &:active {
    transform: translateY(${theme.edge});
    box-shadow: none;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  &[aria-pressed="true"] {
    border-color: ${theme.color.blue};
    background: ${theme.color.blueTint};
    box-shadow: 0 ${theme.edge} 0 ${theme.color.blue};

    > span:first-child {
      background: ${theme.color.surface};
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const TileName = styled.span`
  flex: 1;
  min-width: 0;
  font-weight: ${theme.weight.heavy};
  line-height: ${theme.leading.tight};
  overflow-wrap: break-word;

  [aria-pressed="true"] > & {
    color: ${theme.color.blueDark};
  }
`;

const TileCount = styled.span`
  padding: 0 0.5rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surfaceAlt};
  color: ${theme.color.muted};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};

  [aria-pressed="true"] > & {
    background: ${theme.color.surface};
    color: ${theme.color.blueDark};
  }
`;

const BADGE = { sm: "2.25rem", md: "2.75rem", lg: "3rem" } as const;

const Badge = styled.span<{ $tone: Tone; $size?: keyof typeof BADGE }>`
  display: grid;
  flex: none;
  place-items: center;
  width: ${(p) => BADGE[p.$size ?? "md"]};
  height: ${(p) => BADGE[p.$size ?? "md"]};
  border-radius: ${(p) => (p.$size === "sm" ? theme.radius.pill : theme.radius.sm)};
  background: ${(p) => TONES[p.$tone].bg};
`;

const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const Pager = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`;

const Panel = styled.section`
  display: grid;
  gap: 1rem;
  min-width: 0;
  padding: 1rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};

  @media (min-width: 48rem) {
    padding: 1.25rem;
  }

  @media (min-width: 64rem) {
    grid-template-rows: auto auto minmax(0, 1fr) auto;
    gap: 0.75rem;
    min-height: 0;
  }
`;

const Rows = styled.ul`
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0 0 ${theme.edge};
  list-style: none;

  @media (min-width: 64rem) {
    grid-template-rows: repeat(${PAGE_SIZE}, minmax(3.5rem, 1fr));
    gap: 0.375rem;
    height: 100%;
  }

  > li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    grid-template-areas:
      "badge info menu"
      "score score score"
      "action action action";
    align-items: center;
    gap: 0.75rem;
    margin: 0;
    padding: 0.75rem;
    border: ${theme.border} solid ${theme.color.border};
    border-radius: ${theme.radius.md};
    background: ${theme.color.surface};
    box-shadow: 0 ${theme.edge} 0 ${theme.color.border};

    @media (min-width: 48rem) {
      grid-template-columns: auto minmax(0, 1fr) 13rem 8rem auto;
      grid-template-areas: "badge info score action menu";
      min-height: 4.5rem;
      padding: 0.5rem 0.75rem;

      p,
      h3 {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    @media (min-width: 64rem) {
      min-height: 0;
      padding-block: 0.25rem;

      p,
      h3 {
        line-height: ${theme.leading.tight};
      }
    }
  }
`;

const ListArea = styled.div`
  @media (min-width: 64rem) {
    min-height: 0;
    overflow-y: auto;
  }
`;

const Info = styled.div`
  grid-area: info;
  display: grid;
  min-width: 0;
  overflow-wrap: anywhere;
`;

const Score = styled.div`
  grid-area: score;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;

  > div {
    display: grid;
    min-width: 0;
  }
`;

const Action = styled(Button)`
  grid-area: action;
`;

const Menu = styled.div`
  grid-area: menu;
`;

const shimmer = keyframes`
  from { background-position: 100% 0; }
  to { background-position: -100% 0; }
`;

const Bone = styled.span<{ $area?: string; $w?: string; $h?: string }>`
  grid-area: ${(p) => p.$area ?? "auto"};
  display: block;
  width: ${(p) => p.$w ?? "100%"};
  max-width: 100%;
  height: ${(p) => p.$h ?? "0.75rem"};
  border-radius: ${theme.radius.sm};
  background: linear-gradient(90deg, ${theme.color.surfaceAlt} 25%, ${theme.color.border} 50%, ${theme.color.surfaceAlt} 75%);
  background-size: 200% 100%;

  @media (prefers-reduced-motion: no-preference) {
    animation: ${shimmer} 1.2s linear infinite;
  }
`;

const BoneText = styled(Info)`
  gap: 0.5rem;
`;

const Empty = styled.div`
  display: grid;
  justify-items: center;
  gap: 0.5rem;
  padding: 2.5rem 1rem;
  border: ${theme.border} dashed ${theme.color.border};
  border-radius: ${theme.radius.md};
  text-align: center;

  > a {
    margin-top: 1rem;
    text-decoration: none;
  }
`;

const EmptyBadge = styled.span`
  display: grid;
  place-items: center;
  width: 5rem;
  height: 5rem;
  margin-bottom: 0.5rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.blueTint};
`;

const Failure = styled(Text)`
  color: ${theme.color.pinkDark};
`;

function LatestScore({ item, total }: { item: Practice | Deck; total: number }) {
  if (!item.attempts || !item.lastTakenAt) {
    return (
      <Score>
        <Icon name="emoji_events" filled color="muted" />
        <Text $variant="small" $tone="muted" $weight="bold">
          {isDeck(item) ? "Not studied yet" : "Not taken yet"}
        </Text>
      </Score>
    );
  }
  const lastTry = [
    formatFinished(item.lastTakenAt),
    item.lastDurationSeconds != null && `took ${formatDuration(item.lastDurationSeconds)}`,
    `${item.attempts} ${item.attempts === 1 ? "try" : "tries"}`,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <Score>
      <Icon name="emoji_events" filled color="goldDark" />
      <div>
        <Text $variant="small" $weight="heavy">
          {isDeck(item) ? `Latest: got ${item.lastScore} / ${total}` : `Latest score ${item.lastScore} / ${total}`}
        </Text>
        <Text $variant="small" $tone="muted" title={lastTry}>
          {lastTry}
        </Text>
      </div>
    </Score>
  );
}

const date = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
const quizzes = (n: number) => `${n} ${n === 1 ? "quiz" : "quizzes"}`;
const decksText = (n: number) => `${n} flashcard ${n === 1 ? "set" : "sets"}`;
const isDeck = (item: Practice | Deck): item is Deck => "cards" in item;

export function PracticeLibrary() {
  const id = useId();
  const practices = usePractices();
  const categoryList = useCategories();
  const deleteCategory = useDeleteCategory();
  const movePractice = useMovePractice();
  const deletePractice = useDeletePractice();
  const recordScore = useRecordScore();
  const recordStudy = useRecordStudy();
  const deckList = useDecks();
  const deleteDeck = useDeleteDeck();
  const panelRef = useRef<HTMLElement>(null);
  const [picked, setPicked] = useState(ALL);
  const [kind, setKind] = useState<Kind>("all");
  const [page, setPage] = useState(1);
  const [deletingCategory, setDeletingCategory] = useState<Category>();
  const [moving, setMoving] = useState<{ practice: Practice; to: string }>();
  const [deleting, setDeleting] = useState<Practice | Deck>();
  const [taking, setTaking] = useState<Practice>();
  const [studying, setStudying] = useState<Deck>();
  const [viewing, setViewing] = useState<Practice>();

  const tests = practices.data ?? [];
  const decks = deckList.data ?? [];
  const categories = categoryList.data ?? [];
  const finished = [...tests, ...decks]
    .filter((p) => p.lastTakenAt)
    .sort((a, b) => (b.lastTakenAt ?? "").localeCompare(a.lastTakenAt ?? ""));
  const userCategory = categories.find((c) => c.id === picked);
  const selected = userCategory || picked === NONE || picked === DONE ? picked : ALL;
  const inSelected = (p: Practice) =>
    selected === ALL || (selected === NONE ? p.categoryId === null : p.categoryId === selected);
  const shown: (Practice | Deck)[] =
    selected === DONE
      ? finished
      : selected === ALL
        ? [...(kind === "flashcards" ? [] : tests), ...(kind === "quiz" ? [] : decks)].sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt),
          )
        : tests.filter(inSelected);
  const deckCount = shown.filter(isDeck).length;
  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const items: {
    id: string;
    name: string;
    icon: IconName;
    tone: Tone;
    count: number;
  }[] = [
    {
      id: ALL,
      name: "All practices",
      icon: "menu_book",
      tone: "blue",
      count: tests.length + decks.length,
    },
    {
      id: DONE,
      name: "Finished",
      icon: "emoji_events",
      tone: "gold",
      count: finished.length,
    },
    {
      id: NONE,
      name: "No category",
      icon: "quiz",
      tone: "grey",
      count: tests.filter((p) => p.categoryId === null).length,
    },
    ...categories.map((c, i) => ({
      id: c.id,
      name: c.name,
      icon: "school" as const,
      tone: CATEGORY_TONES[i % CATEGORY_TONES.length],
      count: tests.filter((p) => p.categoryId === c.id).length,
    })),
  ];
  const noCategory = items.find((item) => item.id === NONE) ?? items[0];
  const itemOf = (categoryId: string | null) => items.find((item) => item.id === categoryId) ?? noCategory;
  const current = items.find((item) => item.id === selected) ?? items[0];
  const failed = [deleteCategory, movePractice, deletePractice, recordScore, deleteDeck, recordStudy].find(
    (m) => m.error,
  )?.error;
  const summary = [
    !(selected === ALL && kind === "flashcards") && quizzes(shown.length - deckCount),
    (selected === DONE || (selected === ALL && kind !== "quiz")) && decksText(deckCount),
  ]
    .filter(Boolean)
    .join(" · ");

  if (studying) {
    return (
      <Flashcards
        cards={studying.cards}
        title={studying.title}
        onFinish={(marks, seconds) => recordStudy.mutate({ id: studying.id, marks, seconds })}
        onExit={() => setStudying(undefined)}
        exitLabel="Back to My practices"
      />
    );
  }

  if (taking) {
    return (
      <Quiz
        questions={taking.questions}
        mode={taking.answerMode}
        category={categories.find((c) => c.id === taking.categoryId)?.name}
        secondsPerQuestion={taking.timePerQuestion * 60}
        onFinish={(score, answers, seconds) => recordScore.mutate({ id: taking.id, score, answers, seconds })}
        onExit={() => setTaking(undefined)}
        exitLabel="Back to My practices"
      />
    );
  }

  if (viewing?.lastAnswers) {
    return (
      <QuizResults
        questions={viewing.questions}
        answers={viewing.lastAnswers}
        category={categories.find((c) => c.id === viewing.categoryId)?.name}
        onRetry={() => {
          setViewing(undefined);
          setTaking(viewing);
        }}
        onExit={() => setViewing(undefined)}
        exitLabel="Back to My practices"
        finishedAt={viewing.lastTakenAt}
        seconds={viewing.lastDurationSeconds}
      />
    );
  }

  return (
    <Page>
      <Section aria-labelledby={`${id}-categories`}>
        <div>
          <Text as="h2" id={`${id}-categories`} $variant="h3">
            Practice categories
          </Text>
          <Text $variant="small" $tone="muted">
            {categories.length === 0
              ? "Your categories show up here. Add one in the Category field when you create a quiz."
              : "Pick a category to see its quizzes."}
          </Text>
        </div>
        <Tiles>
          {items.map((item) => (
            <li key={item.id}>
              <Tile
                type="button"
                aria-pressed={item.id === selected}
                onClick={() => {
                  setPicked(item.id);
                  setPage(1);
                }}
              >
                <Badge $tone={item.tone} $size="sm">
                  <Icon name={item.icon} size="sm" filled color={TONES[item.tone].fg} />
                </Badge>
                <TileName>{item.name}</TileName>
                <TileCount>
                  <span aria-hidden="true">{item.count}</span>
                  <VisuallyHidden>
                    ,{" "}
                    {item.id === ALL || item.id === DONE
                      ? `${item.count} ${item.count === 1 ? "practice" : "practices"}`
                      : quizzes(item.count)}
                  </VisuallyHidden>
                </TileCount>
              </Tile>
            </li>
          ))}
        </Tiles>
      </Section>

      <Panel ref={panelRef} aria-labelledby={`${id}-current`}>
        <Head>
          <Badge $tone={current.tone} $size="lg">
            <Icon name={current.icon} filled color={TONES[current.tone].fg} />
          </Badge>
          <div>
            <Text as="h2" id={`${id}-current`} $variant="h4">
              {current.name}
            </Text>
            <Text $variant="small" $tone="muted">
              {summary}
            </Text>
          </div>
          {selected === ALL && (
            <KindFilter>
              <Select
                label="Show"
                value={kind}
                onChange={(e) => {
                  setKind(e.target.value as Kind);
                  setPage(1);
                }}
              >
                {Object.entries(KINDS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </KindFilter>
          )}
          {userCategory && (
            <DropdownMenu label={`Options for ${userCategory.name}`} iconOnly align="end">
              <MenuItem
                icon="delete"
                variant="danger"
                disabled={shown.length > 0}
                onSelect={() => setDeletingCategory(userCategory)}
              >
                {shown.length > 0 ? "Delete category (move its quizzes out first)" : "Delete category"}
              </MenuItem>
            </DropdownMenu>
          )}
        </Head>

        <Failure role="alert" $variant="small" $weight="bold">
          {failed && `Couldn't save that change. ${errorMessage(failed)}`}
        </Failure>

        {practices.isPending || deckList.isPending ? (
          <ListArea>
            <VisuallyHidden role="status">Loading your quizzes</VisuallyHidden>
            <Rows aria-hidden="true">
              {Array.from({ length: PAGE_SIZE }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: placeholders, all the same
                <li key={i}>
                  <Bone $area="badge" $w="2.75rem" $h="2.75rem" />
                  <BoneText>
                    <Bone $w="60%" $h="1rem" />
                    <Bone $w="85%" />
                  </BoneText>
                  <Bone $area="score" $w="10rem" />
                  <Bone $area="action" $h="2.75rem" />
                  <Bone $area="menu" $w="2.75rem" $h="2.75rem" />
                </li>
              ))}
            </Rows>
          </ListArea>
        ) : shown.length > 0 ? (
          <>
            <ListArea>
              <Rows>
                {shown.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE).map((p) => {
                  if (isDeck(p)) {
                    const about = `Flashcards · ${p.cards.length} cards · Saved ${date(p.createdAt)}`;
                    return (
                      <li key={p.id}>
                        <Badge $tone="blue" style={{ gridArea: "badge" }}>
                          <Icon name="style" filled color={TONES.blue.fg} />
                        </Badge>
                        <Info>
                          <Text as="h3" $variant="body" $weight="heavy" title={p.title}>
                            {p.title}
                          </Text>
                          <Text $variant="small" $tone="muted" title={about}>
                            {about}
                          </Text>
                        </Info>
                        <LatestScore item={p} total={p.cards.length} />
                        <Action variant={p.attempts ? "secondary" : "primary"} onClick={() => setStudying(p)}>
                          Study
                        </Action>
                        <Menu>
                          <DropdownMenu label={`Options for ${p.title}`} iconOnly align="end">
                            <MenuItem icon="delete" variant="danger" onSelect={() => setDeleting(p)}>
                              Delete
                            </MenuItem>
                          </DropdownMenu>
                        </Menu>
                      </li>
                    );
                  }
                  const category = itemOf(p.categoryId);
                  const details = [
                    (selected === ALL || selected === DONE) && category.name,
                    `${p.questions.length} questions`,
                    DIFFICULTIES[p.difficulty],
                    MODES[p.answerMode],
                    p.timePerQuestion ? `${p.timePerQuestion} min each` : "No time limit",
                    `Saved ${date(p.createdAt)}`,
                  ]
                    .filter(Boolean)
                    .join(" · ");
                  return (
                    <li key={p.id}>
                      <Badge $tone={category.tone} style={{ gridArea: "badge" }}>
                        <Icon name="quiz" filled color={TONES[category.tone].fg} />
                      </Badge>
                      <Info>
                        <Text as="h3" $variant="body" $weight="heavy" title={p.title}>
                          {p.title}
                        </Text>
                        <Text $variant="small" $tone="muted" title={details}>
                          {details}
                        </Text>
                      </Info>
                      <LatestScore item={p} total={p.questions.length} />
                      <Action variant={p.attempts ? "secondary" : "primary"} onClick={() => setTaking(p)}>
                        {p.attempts ? "Try again" : "Start"}
                      </Action>
                      <Menu>
                        <DropdownMenu label={`Options for ${p.title}`} iconOnly align="end">
                          {p.attempts > 0 && (
                            <MenuItem icon="visibility" disabled={!p.lastAnswers} onSelect={() => setViewing(p)}>
                              {p.lastAnswers ? "View result" : "View result (not saved, take it again)"}
                            </MenuItem>
                          )}
                          <MenuItem
                            icon="flag"
                            onSelect={() =>
                              setMoving({
                                practice: p,
                                to: p.categoryId ?? "",
                              })
                            }
                          >
                            Move to category
                          </MenuItem>
                          <MenuItem icon="delete" variant="danger" onSelect={() => setDeleting(p)}>
                            Delete
                          </MenuItem>
                        </DropdownMenu>
                      </Menu>
                    </li>
                  );
                })}
              </Rows>
            </ListArea>
            {shown.length > PAGE_SIZE && (
              <Pager>
                <Text $variant="small" $tone="muted">
                  {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, shown.length)} of{" "}
                  {shown.length}
                </Text>
                <Pagination
                  page={currentPage}
                  pageCount={pageCount}
                  label="Quiz pages"
                  onPageChange={(n) => {
                    setPage(n);
                    panelRef.current?.scrollIntoView({ block: "start" });
                  }}
                />
              </Pager>
            )}
          </>
        ) : (
          <Empty>
            <EmptyBadge>
              <Icon name="menu_book" size="xl" color="blueDark" />
            </EmptyBadge>
            <Text $weight="bold">
              {selected === ALL && kind === "flashcards" ? "No flashcards yet" : "No quizzes here yet"}
            </Text>
            <Text $variant="small" $tone="muted">
              {userCategory
                ? `Quizzes you put in ${userCategory.name} show up here.`
                : selected === DONE
                  ? "Saved quizzes and flashcards you finish show up here, with your latest score."
                  : selected === ALL && kind === "flashcards"
                    ? 'Pick Flashcards in Create practice\'s settings, then "Save for later" to keep them here.'
                    : 'Make a quiz and pick "Save for later" to keep it here.'}
            </Text>
            <ButtonFace as={Link} href="/practice/create">
              Create practice
            </ButtonFace>
          </Empty>
        )}
      </Panel>

      <Modal
        open={deletingCategory !== undefined}
        size="sm"
        title={`Delete "${deletingCategory?.name ?? ""}"?`}
        description="This empty category will be gone for good."
        onClose={(value) => {
          if (value === "delete" && deletingCategory) deleteCategory.mutate(deletingCategory.id);
          setDeletingCategory(undefined);
        }}
        actions={
          <>
            <Button type="submit" variant="secondary" value="cancel">
              Cancel
            </Button>
            <Button type="submit" variant="delete" value="delete">
              Delete
            </Button>
          </>
        }
      />
      <Modal
        open={moving !== undefined}
        size="sm"
        title="Move to category"
        description={moving?.practice.title}
        onClose={(value) => {
          if (value === "move" && moving)
            movePractice.mutate({
              id: moving.practice.id,
              categoryId: moving.to || null,
            });
          setMoving(undefined);
        }}
        actions={
          <>
            <Button type="submit" variant="secondary" value="cancel">
              Cancel
            </Button>
            <Button type="submit" value="move">
              Move
            </Button>
          </>
        }
      >
        <Select
          label="Category"
          value={moving?.to ?? ""}
          onChange={(e) => moving && setMoving({ ...moving, to: e.target.value })}
          data-autofocus
        >
          <option value="">No category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </Modal>
      <Modal
        open={deleting !== undefined}
        size="sm"
        title={`Delete "${deleting?.title ?? ""}"?`}
        description={
          deleting && isDeck(deleting) ? "These flashcards will be gone for good." : "This quiz will be gone for good."
        }
        onClose={(value) => {
          if (value === "delete" && deleting) (isDeck(deleting) ? deleteDeck : deletePractice).mutate(deleting.id);
          setDeleting(undefined);
        }}
        actions={
          <>
            <Button type="submit" variant="secondary" value="cancel">
              Cancel
            </Button>
            <Button type="submit" variant="delete" value="delete">
              Delete
            </Button>
          </>
        }
      />
    </Page>
  );
}
