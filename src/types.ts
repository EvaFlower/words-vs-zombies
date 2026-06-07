export interface Question {
  word: string;
  phonetic: string;
  options: string[];
  answerIndex: number;
  exampleSentence: string;
  exampleTranslation: string;
}

export type GameStatus = "IDLE" | "LOADING" | "PLAYING" | "RESULT";

export interface GameSettings {
  category: "plants-vs-zombies" | "elementary" | "junior" | "cet4" | "custom";
  timeLimitPerWord: number; // in seconds, e.g. 5 to 30. Adjustable!
  customWordsText: string;
}

export interface GameStats {
  score: number; // how many answers correct
  currentIndex: number; // current question index (0 to 14)
  history: Array<{
    word: string;
    userInput: number; // index chosen
    correct: boolean;
    timeSpent: number;
  }>;
}
