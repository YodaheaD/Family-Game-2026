import { notFound, redirect } from "next/navigation";
import {
  goBackFromQuestionAction,
  nextAfterAnswerAction,
  showAnswerAction,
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
  const showAnswer = game.phase === "answer" || game.phase === "scoring";
  const canReveal = game.phase === "ready" || game.phase === "question";

  return (
    <div className="grid gap-6 text-2xl">
      <Scoreboard players={players} />

      <Card>
        <CardHeader>
          <CardTitle className="text-4xl">
            {question.topicName} · {question.value}
          </CardTitle>
          <CardDescription className="text-2xl">
            Players hold up A, B, C, or D. The host reveals the correct answer
            after they choose.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <p className="text-4xl">{question.description}</p>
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
                  <CardTitle className="flex items-center gap-3 text-3xl">
                    <Badge className="px-3 py-1 text-3xl">{answer.letter}</Badge>
                    {answer.text}
                  </CardTitle>
                </CardHeader>
                {showAnswer && answer.isCorrect ? (
                  <CardContent>
                    <Badge variant="secondary" className="px-3 py-1 text-2xl">
                      Correct answer
                    </Badge>
                  </CardContent>
                ) : null}
              </Card>
            ))}
          </div>

          {canReveal ? (
            <div className="flex flex-wrap gap-2">
              <form action={goBackFromQuestionAction}>
                <input type="hidden" name="gameId" value={gameId} />
                <Button type="submit" variant="outline" size="lg" className="text-2xl">
                  Go Back
                </Button>
              </form>
              <form action={showAnswerAction}>
                <input type="hidden" name="gameId" value={gameId} />
                <Button type="submit" size="lg" className="text-2xl">
                  Reveal answer
                </Button>
              </form>
            </div>
          ) : null}

          {game.phase === "answer" ? (
            <form action={nextAfterAnswerAction}>
              <input type="hidden" name="gameId" value={gameId} />
              <Button type="submit" size="lg" className="text-2xl">
                Next
              </Button>
            </form>
          ) : null}
        </CardContent>
      </Card>

      {game.phase === "scoring" ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-4xl">
              Who got the answer correct?
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl">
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
