"use client";

import { useState } from "react";
import { createQuestionAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { QUESTION_VALUES, type Topic } from "@/lib/types";

export function QuestionForm({ topics }: { topics: Topic[] }) {
  const [topicMode, setTopicMode] = useState<"existing" | "new">(
    topics.length > 0 ? "existing" : "new",
  );
  const [topicId, setTopicId] = useState(topics[0]?.id ?? "");
  const [value, setValue] = useState("100");

  return (
    <form action={createQuestionAction} className="grid gap-4">
      <input type="hidden" name="topicMode" value={topicMode} />
      <input type="hidden" name="topicId" value={topicId} />
      <input type="hidden" name="value" value={value} />

      <div className="grid gap-2">
        <Label>Topic</Label>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={topicMode === "existing" ? "default" : "outline"}
            onClick={() => setTopicMode("existing")}
            disabled={topics.length === 0}
          >
            Existing topic
          </Button>
          <Button
            type="button"
            variant={topicMode === "new" ? "default" : "outline"}
            onClick={() => setTopicMode("new")}
          >
            New topic
          </Button>
        </div>
        {topicMode === "existing" ? (
          <Select value={topicId} onValueChange={setTopicId}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a topic" />
            </SelectTrigger>
            <SelectContent>
              {topics.map((topic) => (
                <SelectItem key={topic.id} value={topic.id}>
                  {topic.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Input
            name="newTopicName"
            placeholder="New topic name"
            required={topicMode === "new"}
          />
        )}
      </div>

      <div className="grid gap-2">
        <Label>Value</Label>
        <Select value={value} onValueChange={setValue}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {QUESTION_VALUES.map((item) => (
              <SelectItem key={item} value={String(item)}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description">Question description</Label>
        <Textarea id="description" name="description" required />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="photo">Photo (optional)</Label>
        <Input id="photo" name="photo" type="file" accept="image/*" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="correctAnswer">Correct answer</Label>
        <Input id="correctAnswer" name="correctAnswer" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="wrongAnswer1">Wrong answer 1</Label>
        <Input id="wrongAnswer1" name="wrongAnswer1" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="wrongAnswer2">Wrong answer 2</Label>
        <Input id="wrongAnswer2" name="wrongAnswer2" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="wrongAnswer3">Wrong answer 3</Label>
        <Input id="wrongAnswer3" name="wrongAnswer3" required />
      </div>

      <Button type="submit">Save question</Button>
    </form>
  );
}
