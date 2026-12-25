import Link from "next/link";
import { photoUrl } from "@/lib/azure";
import { listQuestions } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const dynamic = "force-dynamic";

export default async function QuestionsPage() {
  const questions = await listQuestions();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Question bank</CardTitle>
        <CardDescription>
          Topics become board columns. Values become board rows.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/questions/new">Add question</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/questions/new">Add with CSV</Link>
          </Button>
        </div>
        {questions.length === 0 ? (
          <p>No questions yet. Author a few before starting a game.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Topic</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Question</TableHead>
                <TableHead>Photo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {questions.map((question) => (
                <TableRow key={question.id}>
                  <TableCell>{question.topicName}</TableCell>
                  <TableCell>{question.value}</TableCell>
                  <TableCell>{question.description}</TableCell>
                  <TableCell>
                    {question.photoBlobName ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photoUrl(question.photoBlobName) ?? ""}
                        alt=""
                        className="h-12 w-12 object-cover"
                      />
                    ) : (
                      "—"
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
