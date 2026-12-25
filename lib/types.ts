export const QUESTION_VALUES = [100, 200, 300, 400, 500] as const;
export type QuestionValue = (typeof QUESTION_VALUES)[number];

export const ANSWER_LETTERS = ["A", "B", "C", "D"] as const;
export type AnswerLetter = (typeof ANSWER_LETTERS)[number];

export type GameStatus = "active" | "ended";
export type GamePhase = "board" | "ready" | "question" | "answer" | "scoring";

export type Topic = {
  id: string;
  name: string;
  createdAt: string;
};

export type Question = {
  id: string;
  topicId: string;
  topicName: string;
  value: QuestionValue;
  description: string;
  correctAnswer: string;
  wrongAnswer1: string;
  wrongAnswer2: string;
  wrongAnswer3: string;
  photoBlobName: string | null;
  createdAt: string;
};

export type Player = {
  id: string;
  gameId: string;
  name: string;
  score: number;
  order: number;
};

export type Game = {
  id: string;
  status: GameStatus;
  phase: GamePhase;
  currentQuestionId: string | null;
  currentTopicId: string | null;
  answerOrder: string[];
  usedQuestionIds: string[];
  createdAt: string;
};

export type ShuffledAnswer = {
  letter: AnswerLetter;
  text: string;
  isCorrect: boolean;
};
