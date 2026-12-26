import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Player } from "@/lib/types";

export function Scoreboard({ players }: { players: Player[] }) {
  const ranked = [...players].sort((a, b) => b.score - a.score);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-4xl">Scores</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        {ranked.map((player) => (
          <Badge key={player.id} variant="secondary" className="px-4 py-2 text-3xl">
            {player.name}: {player.score}
          </Badge>
        ))}
      </CardContent>
    </Card>
  );
}
