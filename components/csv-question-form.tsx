"use client";

import { useActionState } from "react";
import {
  addQuestionsFromCsvAction,
  type CsvImportState,
} from "@/app/actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CSV_HEADERS } from "@/lib/csv";

const initialState: CsvImportState = { errors: [] };

export function CsvQuestionForm() {
  const [state, formAction] = useActionState(
    addQuestionsFromCsvAction,
    initialState,
  );

  return (
    <form action={formAction} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="csv">CSV text</Label>
        <Textarea
          id="csv"
          name="csv"
          required
          placeholder={`${CSV_HEADERS.join(",")}\nScience,100,What planet is closest to the Sun?,Mercury,Venus,Earth,Mars`}
        />
      </div>

      {state.errors.length > 0 ? (
        <Alert variant="destructive">
          <AlertTitle>CSV was not added</AlertTitle>
          <AlertDescription>
            <ul>
              {state.errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit">Add</Button>
    </form>
  );
}
