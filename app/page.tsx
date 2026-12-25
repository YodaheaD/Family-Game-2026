import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listGames, listPlayers, listQuestions, listTopics } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [topics, questions, games] = await Promise.all([
    listTopics(),
    listQuestions(),
    listGames(),
  ]);

  const activeGames = games.filter((game) => game.status === "active");
  const gamesWithPlayers = await Promise.all(
    activeGames.map(async (game) => ({
      game,
      players: await listPlayers(game.id),
    })),
  );

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Family Trivia Board</CardTitle>
          <CardDescription>
            The gamesmaster authors questions, runs the board, reveals answers,
            and awards points.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/questions/new">Author a question</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/games/new">Start a game</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/questions">View questions</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/questions/new">Add with CSV</Link>
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Topics</CardTitle>
          </CardHeader>
          <CardContent>{topics.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Questions</CardTitle>
          </CardHeader>
          <CardContent>{questions.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Active games</CardTitle>
          </CardHeader>
          <CardContent>{activeGames.length}</CardContent>
        </Card>
      </div>

      {gamesWithPlayers.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Continue a game</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {gamesWithPlayers.map(({ game, players }) => (
              <Button key={game.id} asChild variant="outline">
                <Link href={`/games/${game.id}`}>
                  {players.map((player) => player.name).join(", ") || "Game"}
                </Link>
              </Button>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
