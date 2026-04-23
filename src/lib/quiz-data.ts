export type QuizQuestion = {
  q: string;
  opts: string[];
  correct: number;
};

export const QUIZ_QUESTIONS: Record<string, QuizQuestion[]> = {
  "m1-q1": [
    { q: "What year was KRC founded?", opts: ["2010", "2015", "2018", "2021"], correct: 2 },
    {
      q: "Who is the primary point of contact for new hires?",
      opts: ["HR", "Your assigned mentor", "The CEO", "IT"],
      correct: 1,
    },
    {
      q: "What is KRC's primary focus?",
      opts: ["Software only", "Robotic automation & integration", "Consumer electronics", "Research"],
      correct: 1,
    },
  ],
  "m2-q1": [
    {
      q: "Before entering a robot cell, you must always:",
      opts: ["Announce yourself", "Verify E-stop is accessible", "Check LOTO status and safety inputs", "Wait for a supervisor"],
      correct: 2,
    },
  ],
  "m3-q1": [
    {
      q: "In FANUC TP, which instruction moves to a calculated position register?",
      opts: ["J P[1]", "L PR[1]", "MOVE R[1]", "GOTO PR[1]"],
      correct: 1,
    },
  ],
  "m4-q1": [
    {
      q: "Which Polyscope node is used to get numeric input from an operator?",
      opts: ["Popup", "Script with input_integer()", "Halt", "Comment"],
      correct: 1,
    },
  ],
};
