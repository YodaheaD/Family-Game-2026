"use client";

import { useState } from "react";
import { startGameAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PlayerSetupForm() {
  const [names, setNames] = useState(["", ""]);

  return (
    <form action={startGameAction} className="grid gap-4">
      {names.map((name, index) => (
        <div key={index} className="grid gap-2">
          <Label htmlFor={`player-${index}`}>Player {index + 1}</Label>
          <Input
            id={`player-${index}`}
            name="playerName"
            value={name}
            onChange={(event) => {
              const next = [...names];
              next[index] = event.target.value;
              setNames(next);
            }}
            placeholder="Player name"
            required
          />
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setNames([...names, ""])}
        >
          Add player
        </Button>
        {names.length > 1 ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => setNames(names.slice(0, -1))}
          >
            Remove last player
          </Button>
        ) : null}
        <Button type="submit">Start game</Button>
      </div>
    </form>
  );
}
