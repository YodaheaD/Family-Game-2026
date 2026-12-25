import { randomUUID } from "crypto";
import { RestError } from "@azure/data-tables";
import {
  PHOTO_CONTAINER,
  TABLES,
  getBlobServiceClient,
  getTableClient,
  getTableServiceClient,
} from "@/lib/azure";
import { shuffle } from "@/lib/shuffle";
import type {
  Game,
  GamePhase,
  Player,
  Question,
  QuestionValue,
  Topic,
} from "@/lib/types";
import { ANSWER_LETTERS, QUESTION_VALUES } from "@/lib/types";

const TOPIC_PARTITION = "TOPIC";
const GAME_PARTITION = "GAME";

let ensurePromise: Promise<void> | null = null;

function isConflict(error: unknown): boolean {
  return error instanceof RestError && error.statusCode === 409;
}

export async function ensureStorage(): Promise<void> {
  if (!ensurePromise) {
    ensurePromise = createStorage().catch((error) => {
      ensurePromise = null;
      throw error;
    });
  }
  await ensurePromise;
}

async function createStorage(): Promise<void> {
  const tableService = getTableServiceClient();
  for (const tableName of Object.values(TABLES)) {
    try {
      await tableService.createTable(tableName);
    } catch (error) {
      if (!isConflict(error)) throw error;
    }
  }

  const container = getBlobServiceClient().getContainerClient(PHOTO_CONTAINER);
  await container.createIfNotExists({ access: "blob" });
}

function parseJsonArray(value: unknown): string[] {
  if (typeof value !== "string" || value.length === 0) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function asQuestionValue(value: unknown): QuestionValue {
  const numeric = Number(value);
  if ((QUESTION_VALUES as readonly number[]).includes(numeric)) {
    return numeric as QuestionValue;
  }
  return 100;
}

export async function listTopics(): Promise<Topic[]> {
  await ensureStorage();
  const client = getTableClient(TABLES.topics);
  const topics: Topic[] = [];
  for await (const entity of client.listEntities()) {
    topics.push({
      id: String(entity.rowKey),
      name: String(entity.name ?? ""),
      createdAt: String(entity.createdAt ?? ""),
    });
  }
  return topics.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getTopicByName(name: string): Promise<Topic | null> {
  const topics = await listTopics();
  const needle = name.trim().toLowerCase();
  return topics.find((topic) => topic.name.toLowerCase() === needle) ?? null;
}

export async function createTopic(name: string): Promise<Topic> {
  await ensureStorage();
  const existing = await getTopicByName(name);
  if (existing) return existing;

  const topic: Topic = {
    id: randomUUID(),
    name: name.trim(),
    createdAt: new Date().toISOString(),
  };
  await getTableClient(TABLES.topics).createEntity({
    partitionKey: TOPIC_PARTITION,
    rowKey: topic.id,
    name: topic.name,
    createdAt: topic.createdAt,
  });
  return topic;
}

export async function listQuestions(): Promise<Question[]> {
  await ensureStorage();
  const client = getTableClient(TABLES.questions);
  const questions: Question[] = [];
  for await (const entity of client.listEntities()) {
    questions.push({
      id: String(entity.rowKey),
      topicId: String(entity.partitionKey),
      topicName: String(entity.topicName ?? ""),
      value: asQuestionValue(entity.value),
      description: String(entity.description ?? ""),
      correctAnswer: String(entity.correctAnswer ?? ""),
      wrongAnswer1: String(entity.wrongAnswer1 ?? ""),
      wrongAnswer2: String(entity.wrongAnswer2 ?? ""),
      wrongAnswer3: String(entity.wrongAnswer3 ?? ""),
      photoBlobName: entity.photoBlobName
        ? String(entity.photoBlobName)
        : null,
      createdAt: String(entity.createdAt ?? ""),
    });
  }
  return questions.sort((a, b) => {
    const topic = a.topicName.localeCompare(b.topicName);
    if (topic !== 0) return topic;
    return a.value - b.value;
  });
}

export async function findQuestionById(
  questionId: string,
): Promise<Question | null> {
  const questions = await listQuestions();
  return questions.find((question) => question.id === questionId) ?? null;
}

export async function uploadQuestionPhoto(file: File): Promise<string> {
  await ensureStorage();
  const extension = file.name.includes(".")
    ? file.name.slice(file.name.lastIndexOf(".")).toLowerCase()
    : "";
  const blobName = `${randomUUID()}${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const blockBlob = getBlobServiceClient()
    .getContainerClient(PHOTO_CONTAINER)
    .getBlockBlobClient(blobName);
  await blockBlob.uploadData(buffer, {
    blobHTTPHeaders: {
      blobContentType: file.type || "application/octet-stream",
    },
  });
  return blobName;
}

export async function createQuestion(input: {
  topicId: string;
  topicName: string;
  value: QuestionValue;
  description: string;
  correctAnswer: string;
  wrongAnswer1: string;
  wrongAnswer2: string;
  wrongAnswer3: string;
  photoBlobName: string | null;
}): Promise<Question> {
  await ensureStorage();
  const question: Question = {
    id: randomUUID(),
    ...input,
    createdAt: new Date().toISOString(),
  };
  await getTableClient(TABLES.questions).createEntity({
    partitionKey: question.topicId,
    rowKey: question.id,
    topicName: question.topicName,
    value: question.value,
    description: question.description,
    correctAnswer: question.correctAnswer,
    wrongAnswer1: question.wrongAnswer1,
    wrongAnswer2: question.wrongAnswer2,
    wrongAnswer3: question.wrongAnswer3,
    photoBlobName: question.photoBlobName ?? "",
    createdAt: question.createdAt,
  });
  return question;
}

function mapGame(entity: Record<string, unknown>): Game {
  return {
    id: String(entity.rowKey),
    status: entity.status === "ended" ? "ended" : "active",
    phase: (["board", "ready", "question", "answer", "scoring"].includes(
      String(entity.phase),
    )
      ? String(entity.phase)
      : "board") as GamePhase,
    currentQuestionId: entity.currentQuestionId
      ? String(entity.currentQuestionId)
      : null,
    currentTopicId: entity.currentTopicId
      ? String(entity.currentTopicId)
      : null,
    answerOrder: parseJsonArray(entity.answerOrder),
    usedQuestionIds: parseJsonArray(entity.usedQuestionIds),
    createdAt: String(entity.createdAt ?? ""),
  };
}

export async function listGames(): Promise<Game[]> {
  await ensureStorage();
  const games: Game[] = [];
  for await (const entity of getTableClient(TABLES.games).listEntities()) {
    games.push(mapGame(entity as Record<string, unknown>));
  }
  return games.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getGame(gameId: string): Promise<Game | null> {
  await ensureStorage();
  try {
    const entity = await getTableClient(TABLES.games).getEntity(
      GAME_PARTITION,
      gameId,
    );
    return mapGame(entity as Record<string, unknown>);
  } catch (error) {
    if (error instanceof RestError && error.statusCode === 404) return null;
    throw error;
  }
}

export async function saveGame(game: Game): Promise<void> {
  await ensureStorage();
  await getTableClient(TABLES.games).upsertEntity(
    {
      partitionKey: GAME_PARTITION,
      rowKey: game.id,
      status: game.status,
      phase: game.phase,
      currentQuestionId: game.currentQuestionId ?? "",
      currentTopicId: game.currentTopicId ?? "",
      answerOrder: JSON.stringify(game.answerOrder),
      usedQuestionIds: JSON.stringify(game.usedQuestionIds),
      createdAt: game.createdAt,
    },
    "Replace",
  );
}

export async function listPlayers(gameId: string): Promise<Player[]> {
  await ensureStorage();
  const players: Player[] = [];
  const client = getTableClient(TABLES.players);
  for await (const entity of client.listEntities({
    queryOptions: { filter: `PartitionKey eq '${gameId}'` },
  })) {
    players.push({
      id: String(entity.rowKey),
      gameId,
      name: String(entity.name ?? ""),
      score: Number(entity.score ?? 0),
      order: Number(entity.order ?? 0),
    });
  }
  return players.sort((a, b) => a.order - b.order);
}

export async function createGame(playerNames: string[]): Promise<Game> {
  await ensureStorage();
  const game: Game = {
    id: randomUUID(),
    status: "active",
    phase: "board",
    currentQuestionId: null,
    currentTopicId: null,
    answerOrder: [],
    usedQuestionIds: [],
    createdAt: new Date().toISOString(),
  };
  await saveGame(game);

  const playerClient = getTableClient(TABLES.players);
  for (const [index, name] of playerNames.entries()) {
    await playerClient.createEntity({
      partitionKey: game.id,
      rowKey: randomUUID(),
      name,
      score: 0,
      order: index,
    });
  }
  return game;
}

export async function updatePlayerScore(
  gameId: string,
  playerId: string,
  score: number,
): Promise<void> {
  await ensureStorage();
  await getTableClient(TABLES.players).updateEntity(
    {
      partitionKey: gameId,
      rowKey: playerId,
      score,
    },
    "Merge",
  );
}

export function shuffledAnswersFor(question: Question): string[] {
  return shuffle([
    question.correctAnswer,
    question.wrongAnswer1,
    question.wrongAnswer2,
    question.wrongAnswer3,
  ]);
}

export function labeledAnswers(question: Question, answerOrder: string[]) {
  const order =
    answerOrder.length === 4
      ? answerOrder
      : [
          question.correctAnswer,
          question.wrongAnswer1,
          question.wrongAnswer2,
          question.wrongAnswer3,
        ];
  return order.map((text, index) => ({
    letter: ANSWER_LETTERS[index],
    text,
    isCorrect: text === question.correctAnswer,
  }));
}

export function unusedQuestionForCell(
  questions: Question[],
  usedQuestionIds: string[],
  topicId: string,
  value: QuestionValue,
): Question | null {
  return (
    questions.find(
      (question) =>
        question.topicId === topicId &&
        question.value === value &&
        !usedQuestionIds.includes(question.id),
    ) ?? null
  );
}

export function cellHasQuestion(
  questions: Question[],
  topicId: string,
  value: QuestionValue,
): boolean {
  return questions.some(
    (question) => question.topicId === topicId && question.value === value,
  );
}
