"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createGame,
  createQuestion,
  createTopic,
  findQuestionById,
  getGame,
  listPlayers,
  listTopics,
  saveGame,
  shuffledAnswersFor,
  unusedQuestionForCell,
  updatePlayerScore,
  uploadQuestionPhoto,
  listQuestions,
} from "@/lib/storage";
import { validateQuestionCsv } from "@/lib/csv";
import { QUESTION_VALUES, type QuestionValue } from "@/lib/types";

export type CsvImportState = {
  errors: string[];
};

function requiredString(formData: FormData, key: string): string {
  const value = String(formData.get(key) ?? "").trim();
  if (!value) {
    throw new Error(`${key} is required`);
  }
  return value;
}

export async function createQuestionAction(formData: FormData) {
  const topicMode = String(formData.get("topicMode") ?? "existing");
  const existingTopicId = String(formData.get("topicId") ?? "").trim();
  const newTopicName = String(formData.get("newTopicName") ?? "").trim();
  const value = Number(formData.get("value"));
  const description = requiredString(formData, "description");
  const correctAnswer = requiredString(formData, "correctAnswer");
  const wrongAnswer1 = requiredString(formData, "wrongAnswer1");
  const wrongAnswer2 = requiredString(formData, "wrongAnswer2");
  const wrongAnswer3 = requiredString(formData, "wrongAnswer3");

  if (!(QUESTION_VALUES as readonly number[]).includes(value)) {
    throw new Error("Value must be 100, 200, 300, 400, or 500");
  }

  let topicId = existingTopicId;
  let topicName = "";

  if (topicMode === "new") {
    if (!newTopicName) throw new Error("New topic name is required");
    const topic = await createTopic(newTopicName);
    topicId = topic.id;
    topicName = topic.name;
  } else {
    if (!topicId) throw new Error("Choose an existing topic or create a new one");
    const topics = await listTopics();
    const topic = topics.find((item) => item.id === topicId);
    if (!topic) throw new Error("Topic not found");
    topicName = topic.name;
  }

  const photo = formData.get("photo");
  let photoBlobName: string | null = null;
  if (photo instanceof File && photo.size > 0) {
    photoBlobName = await uploadQuestionPhoto(photo);
  }

  await createQuestion({
    topicId,
    topicName,
    value: value as QuestionValue,
    description,
    correctAnswer,
    wrongAnswer1,
    wrongAnswer2,
    wrongAnswer3,
    photoBlobName,
  });

  revalidatePath("/questions");
  revalidatePath("/questions/new");
  redirect("/questions");
}

export async function addQuestionsFromCsvAction(
  _prevState: CsvImportState,
  formData: FormData,
): Promise<CsvImportState> {
  const csv = String(formData.get("csv") ?? "");
  const [existingQuestions, existingTopics] = await Promise.all([
    listQuestions(),
    listTopics(),
  ]);

  const { rows, errors } = validateQuestionCsv(
    csv,
    existingQuestions.map((question) => ({
      topicName: question.topicName,
      value: question.value,
    })),
  );

  if (errors.length > 0) {
    return { errors };
  }

  const topicByName = new Map(
    existingTopics.map((topic) => [topic.name.toLowerCase(), topic]),
  );

  for (const row of rows) {
    const key = row.topic.toLowerCase();
    let topic = topicByName.get(key);
    if (!topic) {
      topic = await createTopic(row.topic);
      topicByName.set(key, topic);
    }

    await createQuestion({
      topicId: topic.id,
      topicName: topic.name,
      value: row.value,
      description: row.description,
      correctAnswer: row.correctAnswer,
      wrongAnswer1: row.wrongAnswer1,
      wrongAnswer2: row.wrongAnswer2,
      wrongAnswer3: row.wrongAnswer3,
      photoBlobName: null,
    });
  }

  revalidatePath("/questions");
  revalidatePath("/questions/new");
  redirect("/questions");
}

export async function startGameAction(formData: FormData) {
  const names = formData
    .getAll("playerName")
    .map((value) => String(value).trim())
    .filter(Boolean);

  if (names.length === 0) {
    throw new Error("Enter at least one player name");
  }

  const unique = new Set(names.map((name) => name.toLowerCase()));
  if (unique.size !== names.length) {
    throw new Error("Player names must be unique");
  }

  const game = await createGame(names);
  redirect(`/games/${game.id}`);
}

export async function openQuestionAction(formData: FormData) {
  const gameId = requiredString(formData, "gameId");
  const topicId = requiredString(formData, "topicId");
  const value = Number(formData.get("value")) as QuestionValue;

  const game = await getGame(gameId);
  if (!game || game.status !== "active") {
    throw new Error("Game is not active");
  }

  const questions = await listQuestions();
  const question = unusedQuestionForCell(
    questions,
    game.usedQuestionIds,
    topicId,
    value,
  );
  if (!question) {
    throw new Error("That question is not available");
  }

  game.currentQuestionId = question.id;
  game.currentTopicId = question.topicId;
  game.answerOrder = shuffledAnswersFor(question);
  game.phase = "question";
  await saveGame(game);

  revalidatePath(`/games/${gameId}`);
  redirect(`/games/${gameId}/question/${question.id}`);
}

export async function goBackFromQuestionAction(formData: FormData) {
  const gameId = requiredString(formData, "gameId");
  const game = await getGame(gameId);
  if (!game || game.status !== "active") {
    throw new Error("Game is not active");
  }
  if (game.phase !== "ready" && game.phase !== "question") {
    throw new Error("Go Back is only available before the answer is revealed");
  }

  game.currentQuestionId = null;
  game.currentTopicId = null;
  game.answerOrder = [];
  game.phase = "board";
  await saveGame(game);

  revalidatePath(`/games/${gameId}`);
  redirect(`/games/${gameId}`);
}

export async function showAnswerAction(formData: FormData) {
  const gameId = requiredString(formData, "gameId");
  const game = await getGame(gameId);
  if (!game || !game.currentQuestionId) throw new Error("No question is open");
  game.phase = "answer";
  await saveGame(game);
  revalidatePath(`/games/${gameId}/question/${game.currentQuestionId}`);
}

export async function nextAfterAnswerAction(formData: FormData) {
  const gameId = requiredString(formData, "gameId");
  const game = await getGame(gameId);
  if (!game || !game.currentQuestionId) throw new Error("No question is open");
  game.phase = "scoring";
  await saveGame(game);
  revalidatePath(`/games/${gameId}/question/${game.currentQuestionId}`);
}

export async function awardPointsAction(formData: FormData) {
  const gameId = requiredString(formData, "gameId");
  const game = await getGame(gameId);
  if (!game || !game.currentQuestionId) throw new Error("No question is open");

  const question = await findQuestionById(game.currentQuestionId);
  if (!question) throw new Error("Question not found");

  const nobody = String(formData.get("nobody") ?? "") === "true";
  const selectedIds = nobody
    ? []
    : formData.getAll("playerId").map((value) => String(value));

  if (selectedIds.length > 0) {
    const players = await listPlayers(gameId);
    for (const player of players) {
      if (selectedIds.includes(player.id)) {
        await updatePlayerScore(gameId, player.id, player.score + question.value);
      }
    }
  }

  if (!game.usedQuestionIds.includes(question.id)) {
    game.usedQuestionIds.push(question.id);
  }
  game.currentQuestionId = null;
  game.currentTopicId = null;
  game.answerOrder = [];
  game.phase = "board";
  await saveGame(game);

  revalidatePath(`/games/${gameId}`);
  redirect(`/games/${gameId}`);
}

export async function endGameAction(formData: FormData) {
  const gameId = requiredString(formData, "gameId");
  const game = await getGame(gameId);
  if (!game) throw new Error("Game not found");
  game.status = "ended";
  game.phase = "board";
  game.currentQuestionId = null;
  game.currentTopicId = null;
  game.answerOrder = [];
  await saveGame(game);
  revalidatePath(`/games/${gameId}`);
  redirect(`/games/${gameId}/winner`);
}

export async function returnToOpenQuestionAction(formData: FormData) {
  const gameId = requiredString(formData, "gameId");
  const game = await getGame(gameId);
  if (!game?.currentQuestionId) {
    redirect(`/games/${gameId}`);
  }
  redirect(`/games/${gameId}/question/${game.currentQuestionId}`);
}
