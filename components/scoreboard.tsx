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
        <CardTitle>Scores</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {ranked.map((player) => (
          <Badge key={player.id} variant="secondary">
            {player.name}: {player.score}
          </Badge>
        ))}
      </CardContent>
    </Card>
  );
}
