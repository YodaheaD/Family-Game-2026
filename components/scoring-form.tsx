"use client";

import { useState } from "react";
import { awardPointsAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { Player } from "@/lib/types";

export function ScoringForm({
  gameId,
  players,
  value,
}: {
  gameId: string;
  players: Player[];
  value: number;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [nobody, setNobody] = useState(false);

  return (
    <form action={awardPointsAction} className="grid gap-4">
      <input type="hidden" name="gameId" value={gameId} />
      <input type="hidden" name="nobody" value={nobody ? "true" : "false"} />
      {!nobody
        ? selected.map((playerId) => (
            <input key={playerId} type="hidden" name="playerId" value={playerId} />
          ))
        : null}

      <p className="text-2xl text-muted-foreground">
        Award {value} points to each selected player. Choose nobody if no one
        got it.
      </p>

      <div className="grid gap-3">
        {players.map((player) => (
          <div key={player.id} className="flex items-center gap-3">
            <Checkbox
              id={`player-${player.id}`}
              className="h-6 w-6"
              checked={!nobody && selected.includes(player.id)}
              disabled={nobody}
              onCheckedChange={(checked) => {
                setNobody(false);
                setSelected((current) =>
                  checked
                    ? [...current, player.id]
                    : current.filter((id) => id !== player.id),
                );
              }}
            />
            <Label htmlFor={`player-${player.id}`} className="text-2xl">
              {player.name}
            </Label>
          </div>
        ))}
        <div className="flex items-center gap-3">
          <Checkbox
            id="nobody"
            className="h-6 w-6"
            checked={nobody}
            onCheckedChange={(checked) => {
              const next = Boolean(checked);
              setNobody(next);
              if (next) setSelected([]);
            }}
          />
          <Label htmlFor="nobody" className="text-2xl">
            Nobody got it
          </Label>
        </div>
      </div>

      <Button
        type="submit"
        size="lg"
        className="text-2xl"
        disabled={!nobody && selected.length === 0}
      >
        Award points and return to board
      </Button>
    </form>
  );
}
