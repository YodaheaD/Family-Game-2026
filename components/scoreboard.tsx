import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import type { Player } from "@/lib/types";

export function Scoreboard({ players }: { players: Player[] }) {
  const ranked = [...players].sort((a, b) => b.score - a.score);
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center gap-3 p-6">
        <CardTitle className="text-4xl">Scores</CardTitle>
        {ranked.map((player) => (
          <Badge key={player.id} variant="secondary" className="px-4 py-2 text-3xl">
            {player.name}: {player.score}
          </Badge>
        ))}
      </CardContent>
    </Card>
  );
}
