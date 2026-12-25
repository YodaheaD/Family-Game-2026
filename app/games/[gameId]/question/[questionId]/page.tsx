import { notFound, redirect } from "next/navigation";
import {
  nextAfterAnswerAction,
  showAnswerAction,
  showQuestionAction,
} from "@/app/actions";
import { Scoreboard } from "@/components/scoreboard";
import { ScoringForm } from "@/components/scoring-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { photoUrl } from "@/lib/azure";
import {
  findQuestionById,
  getGame,
  labeledAnswers,
  listPlayers,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function QuestionPlayPage({
  params,
}: {
  params: Promise<{ gameId: string; questionId: string }>;
}) {
  const { gameId, questionId } = await params;
  const game = await getGame(gameId);
  if (!game) notFound();
  if (game.status === "ended") redirect(`/games/${gameId}/winner`);
  if (game.currentQuestionId !== questionId) redirect(`/games/${gameId}`);

  const question = await findQuestionById(questionId);
  if (!question) notFound();

  const players = await listPlayers(gameId);
  const answers = labeledAnswers(question, game.answerOrder);
  const photo = photoUrl(question.photoBlobName);
  const showQuestion =
    game.phase === "question" ||
    game.phase === "answer" ||
    game.phase === "scoring";
  const showAnswer = game.phase === "answer" || game.phase === "scoring";

  return (
    <div className="grid gap-6">
      <Scoreboard players={players} />

      <Card>
        <CardHeader>
          <CardTitle>
            {question.topicName} · {question.value}
          </CardTitle>
          <CardDescription>
            Players hold up A, B, C, or D. The host controls each reveal.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {game.phase === "ready" ? (
            <form action={showQuestionAction}>
              <input type="hidden" name="gameId" value={gameId} />
              <Button type="submit">Show the question</Button>
            </form>
          ) : null}

          {showQuestion ? (
            <>
              <p className="text-lg">{question.description}</p>
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo}
                  alt="Question"
                  className="max-h-80 w-auto rounded-md border"
                />
              ) : null}
              <div className="grid gap-2 md:grid-cols-2">
                {answers.map((answer) => (
                  <Card key={answer.letter}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Badge>{answer.letter}</Badge>
                        {showAnswer ? answer.text : "Hidden until reveal"}
                      </CardTitle>
                    </CardHeader>
                    {showAnswer && answer.isCorrect ? (
                      <CardContent>
                        <Badge variant="secondary">Correct answer</Badge>
                      </CardContent>
                    ) : null}
                  </Card>
                ))}
              </div>
            </>
          ) : (
            <p>The question is ready. Show it when the players are set.</p>
          )}

          {game.phase === "question" ? (
            <form action={showAnswerAction}>
              <input type="hidden" name="gameId" value={gameId} />
              <Button type="submit">Show the answer</Button>
            </form>
          ) : null}

          {game.phase === "answer" ? (
            <form action={nextAfterAnswerAction}>
              <input type="hidden" name="gameId" value={gameId} />
              <Button type="submit">Next</Button>
            </form>
          ) : null}
        </CardContent>
      </Card>

      {game.phase === "scoring" ? (
        <Card>
          <CardHeader>
            <CardTitle>Who got the answer correct?</CardTitle>
          </CardHeader>
          <CardContent>
            <ScoringForm
              gameId={gameId}
              players={players}
              value={question.value}
            />
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
