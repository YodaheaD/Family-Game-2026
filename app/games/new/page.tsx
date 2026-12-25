import { PlayerSetupForm } from "@/components/player-setup-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function NewGamePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>New game</CardTitle>
        <CardDescription>
          Enter player names before the board opens. The host stays in control
          of question selection, reveals, and scoring.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <PlayerSetupForm />
      </CardContent>
    </Card>
  );
}
