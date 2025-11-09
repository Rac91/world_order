import React, { createContext, useContext, useState } from "react";
import { quizBank, QuizQuestion } from "../data/questions";

type QuizType = keyof typeof quizBank;

interface QuizContextValue {
    quizType: QuizType;
    setQuizType: (type: QuizType) => void;
    currentIndex: number;
    setCurrentIndex: React.Dispatch<React.SetStateAction<number>>;
    score: number;
    setScore: React.Dispatch<React.SetStateAction<number>>;
    currentQuestion: QuizQuestion;
    totalQuestions: number;
    streak: number;
    setStreak: React.Dispatch<React.SetStateAction<number>>;
    resetStreak: () => void;
  }
  

const QuizContext = createContext<QuizContextValue | null>(null);

export const QuizProvider = ({ children }: { children: React.ReactNode }) => {
  const [quizType, setQuizType] = useState<QuizType>("world");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);

  const questions = quizBank[quizType];
  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;

  const [streak, setStreak] = useState(0);
const resetStreak = () => setStreak(0);

  return (
    <QuizContext.Provider
      value={{
        quizType,
        setQuizType,
        currentIndex,
        setCurrentIndex,
        score,
        setScore,
        currentQuestion,
        totalQuestions,
        streak,
        setStreak,
        resetStreak,
      }}
    >
      {children}
    </QuizContext.Provider>
  );
};

export const useQuiz = () => {
  const ctx = useContext(QuizContext);
  if (!ctx) throw new Error("useQuiz must be inside QuizProvider");
  return ctx;
};
