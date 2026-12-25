import Link from "next/link";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Button asChild variant="link">
          <Link href="/">Family Trivia Board</Link>
        </Button>
        <nav className="flex items-center gap-2">
          <Button asChild variant="ghost">
            <Link href="/questions">Questions</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/questions/new">Add question</Link>
          </Button>
          <Button asChild>
            <Link href="/games/new">New game</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
