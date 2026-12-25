import { QUESTION_VALUES, type QuestionValue } from "@/lib/types";

export const CSV_HEADERS = [
  "topic",
  "value",
  "description",
  "correctAnswer",
  "wrongAnswer1",
  "wrongAnswer2",
  "wrongAnswer3",
] as const;

export type CsvQuestionRow = {
  topic: string;
  value: QuestionValue;
  description: string;
  correctAnswer: string;
  wrongAnswer1: string;
  wrongAnswer2: string;
  wrongAnswer3: string;
  line: number;
};

export type ExistingTopicValue = {
  topicName: string;
  value: number;
};

function parseCsvRecords(text: string): { records: string[][]; error?: string } {
  const input = text.replace(/^\uFEFF/, "");
  const records: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    const next = input[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (next === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      continue;
    }
    if (char === ",") {
      row.push(field);
      field = "";
      continue;
    }
    if (char === "\n") {
      row.push(field);
      records.push(row);
      row = [];
      field = "";
      continue;
    }
    if (char === "\r") {
      continue;
    }
    field += char;
  }

  if (inQuotes) {
    return { records, error: "CSV has an unclosed quoted field." };
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    records.push(row);
  }

  return { records };
}

function isBlankRecord(record: string[]): boolean {
  return record.every((cell) => cell.trim() === "");
}

function topicValueKey(topic: string, value: number): string {
  return `${topic.trim().toLowerCase()}::${value}`;
}

export function validateQuestionCsv(
  text: string,
  existing: ExistingTopicValue[],
): { rows: CsvQuestionRow[]; errors: string[] } {
  const errors: string[] = [];
  const trimmed = text.trim();
  if (!trimmed) {
    return { rows: [], errors: ["Paste CSV text before clicking Add."] };
  }

  const parsed = parseCsvRecords(trimmed);
  if (parsed.error) {
    return { rows: [], errors: [parsed.error] };
  }

  const records = parsed.records.filter((record) => !isBlankRecord(record));
  if (records.length === 0) {
    return { rows: [], errors: ["CSV is empty."] };
  }

  const header = records[0].map((cell) => cell.trim());
  const headerMatches =
    header.length === CSV_HEADERS.length &&
    CSV_HEADERS.every((name, index) => header[index] === name);
  if (!headerMatches) {
    const missing = CSV_HEADERS.filter((name) => !header.includes(name));
    if (missing.length > 0) {
      errors.push(`Missing required columns: ${missing.join(", ")}.`);
    }
    errors.push(`Header must be exactly: ${CSV_HEADERS.join(",")}`);
    return { rows: [], errors };
  }

  const indexByHeader = Object.fromEntries(
    CSV_HEADERS.map((name, index) => [name, index]),
  ) as Record<(typeof CSV_HEADERS)[number], number>;

  const dataRecords = records.slice(1);
  if (dataRecords.length === 0) {
    return { rows: [], errors: ["CSV has a header but no question rows."] };
  }

  const existingKeys = new Set(
    existing.map((item) => topicValueKey(item.topicName, item.value)),
  );
  const seenKeys = new Map<string, number>();
  const rows: CsvQuestionRow[] = [];

  dataRecords.forEach((record, offset) => {
    const line = offset + 2;
    if (record.length !== CSV_HEADERS.length) {
      errors.push(
        `Line ${line}: expected ${CSV_HEADERS.length} columns, found ${record.length}.`,
      );
      return;
    }

    const topic = record[indexByHeader.topic].trim();
    const valueRaw = record[indexByHeader.value].trim();
    const description = record[indexByHeader.description].trim();
    const correctAnswer = record[indexByHeader.correctAnswer].trim();
    const wrongAnswer1 = record[indexByHeader.wrongAnswer1].trim();
    const wrongAnswer2 = record[indexByHeader.wrongAnswer2].trim();
    const wrongAnswer3 = record[indexByHeader.wrongAnswer3].trim();

    if (!topic) errors.push(`Line ${line}: topic is required.`);
    if (!description) errors.push(`Line ${line}: description is required.`);
    if (!correctAnswer) errors.push(`Line ${line}: correctAnswer is required.`);
    if (!wrongAnswer1) errors.push(`Line ${line}: wrongAnswer1 is required.`);
    if (!wrongAnswer2) errors.push(`Line ${line}: wrongAnswer2 is required.`);
    if (!wrongAnswer3) errors.push(`Line ${line}: wrongAnswer3 is required.`);

    const valueNumber = Number(valueRaw);
    const valueOk =
      valueRaw !== "" &&
      Number.isInteger(valueNumber) &&
      (QUESTION_VALUES as readonly number[]).includes(valueNumber);
    if (!valueOk) {
      errors.push(
        `Line ${line}: value must be 100, 200, 300, 400, or 500.`,
      );
    }

    const answers = [correctAnswer, wrongAnswer1, wrongAnswer2, wrongAnswer3];
    if (answers.every(Boolean)) {
      const uniqueAnswers = new Set(answers.map((answer) => answer.toLowerCase()));
      if (uniqueAnswers.size !== 4) {
        errors.push(`Line ${line}: the four answers must be different.`);
      }
    }

    if (topic && valueOk) {
      const key = topicValueKey(topic, valueNumber);
      const firstLine = seenKeys.get(key);
      if (firstLine) {
        errors.push(
          `Line ${line}: topic "${topic}" already has value ${valueNumber} on line ${firstLine}.`,
        );
      } else {
        seenKeys.set(key, line);
      }
      if (existingKeys.has(key)) {
        errors.push(
          `Line ${line}: topic "${topic}" already has a question for value ${valueNumber}.`,
        );
      }
    }

    if (
      topic &&
      description &&
      correctAnswer &&
      wrongAnswer1 &&
      wrongAnswer2 &&
      wrongAnswer3 &&
      valueOk
    ) {
      rows.push({
        topic,
        value: valueNumber as QuestionValue,
        description,
        correctAnswer,
        wrongAnswer1,
        wrongAnswer2,
        wrongAnswer3,
        line,
      });
    }
  });

  if (errors.length > 0) {
    return { rows: [], errors };
  }

  return { rows, errors: [] };
}
