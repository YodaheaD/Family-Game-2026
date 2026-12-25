import { QuestionForm } from "@/components/question-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listTopics } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function NewQuestionPage() {
  const topics = await listTopics();

  return (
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
  );
}
