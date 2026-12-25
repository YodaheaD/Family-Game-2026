import Link from "next/link";
import { notFound } from "next/navigation";
import { Scoreboard } from "@/components/scoreboard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getGame, listPlayers } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function WinnerPage({
  params,
}: {
  params: Promise<{ gameId: string }>;
}) {
  const { gameId } = await params;
  const game = await getGame(gameId);
  if (!game) notFound();

  const players = await listPlayers(gameId);
  const highScore = Math.max(0, ...players.map((player) => player.score));
  const winners = players.filter((player) => player.score === highScore);

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>
            {winners.length > 1 ? "It's a tie" : "Winner"}
          </CardTitle>
          <CardDescription>
            {winners.map((player) => player.name).join(", ") || "No players"}{" "}
            {winners.length === 1 ? "wins" : "share the win"} with {highScore}{" "}
            points.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/games/new">New game</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Home</Link>
          </Button>
        </CardContent>
      </Card>
      <Scoreboard players={players} />
    </div>
  );
}
