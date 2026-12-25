import { CsvQuestionForm } from "@/components/csv-question-form";
import { QuestionForm } from "@/components/question-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CSV_HEADERS } from "@/lib/csv";
import { listTopics } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function NewQuestionPage() {
  const topics = await listTopics();

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Author a question</CardTitle>
          <CardDescription>
            Assign a topic, value, optional photo, the question, the correct
            answer, and three wrong answers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <QuestionForm topics={topics} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Add with CSV</CardTitle>
          <CardDescription>
            Paste CSV text and click Add. The whole paste is checked first. If
            anything is invalid, no questions are added.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <p className="text-sm text-muted-foreground">
            Header: {CSV_HEADERS.join(",")}
          </p>
          <CsvQuestionForm />
        </CardContent>
      </Card>
    </div>
  );
}
