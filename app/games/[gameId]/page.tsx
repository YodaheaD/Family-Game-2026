import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  endGameAction,
  openQuestionAction,
  returnToOpenQuestionAction,
} from "@/app/actions";
import { Scoreboard } from "@/components/scoreboard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  cellHasQuestion,
  getGame,
  listPlayers,
  listQuestions,
  unusedQuestionForCell,
} from "@/lib/storage";
import { QUESTION_VALUES } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function GameBoardPage({
  params,
}: {
  params: Promise<{ gameId: string }>;
}) {
  const { gameId } = await params;
  const game = await getGame(gameId);
  if (!game) notFound();
  if (game.status === "ended") redirect(`/games/${gameId}/winner`);

  const [players, questions] = await Promise.all([
    listPlayers(gameId),
    listQuestions(),
  ]);

  const topics = Array.from(
    new Map(
      questions.map((question) => [
        question.topicId,
        { id: question.topicId, name: question.topicName },
      ]),
    ).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));

  const remaining = questions.filter(
    (question) => !game.usedQuestionIds.includes(question.id),
  ).length;

  return (
    <div className="grid gap-6 text-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-5xl font-semibold">Game board</h1>
          <p className="text-2xl text-muted-foreground">
            Host selects the question the players want. Used questions stay
            marked.
          </p>
        </div>
        <form action={endGameAction}>
          <input type="hidden" name="gameId" value={gameId} />
          <Button type="submit" variant="outline" size="lg" className="text-2xl">
            End game
          </Button>
        </form>
      </div>

      <Scoreboard players={players} />

      {game.currentQuestionId ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-4xl">Question in progress</CardTitle>
            <CardDescription className="text-2xl">
              Return to the open question to finish the reveal and scoring.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={returnToOpenQuestionAction}>
              <input type="hidden" name="gameId" value={gameId} />
              <Button type="submit" size="lg" className="text-2xl">
                Resume question
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {topics.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-4xl">No questions yet</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild size="lg" className="text-2xl">
              <Link href="/questions/new">Author a question</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${topics.length}, minmax(0, 1fr))`,
          }}
        >
          {topics.map((topic) => (
            <Card key={topic.id}>
              <CardHeader>
                <CardTitle className="text-3xl">{topic.name}</CardTitle>
              </CardHeader>
            </Card>
          ))}
          {QUESTION_VALUES.map((value) =>
            topics.map((topic) => {
              const unused = unusedQuestionForCell(
                questions,
                game.usedQuestionIds,
                topic.id,
                value,
              );
              const exists = cellHasQuestion(questions, topic.id, value);
              const used = exists && !unused;

              return (
                <Card key={`${topic.id}-${value}`}>
                  <CardContent className="flex items-center justify-center p-4">
                    {unused && !game.currentQuestionId ? (
                      <form action={openQuestionAction} className="w-full">
                        <input type="hidden" name="gameId" value={gameId} />
                        <input type="hidden" name="topicId" value={topic.id} />
                        <input type="hidden" name="value" value={value} />
                        <Button
                          type="submit"
                          size="lg"
                          className="h-16 w-full text-4xl"
                        >
                          {value}
                        </Button>
                      </form>
                    ) : (
                      <Button
                        type="button"
                        variant="secondary"
                        size="lg"
                        disabled
                        className="h-16 w-full text-3xl"
                      >
                        {used ? "Used" : exists ? value : "—"}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            }),
          )}
        </div>
      )}

      <p className="text-2xl text-muted-foreground">
        {remaining} question{remaining === 1 ? "" : "s"} remaining.
      </p>
    </div>
  );
}
