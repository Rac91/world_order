export type QuizQuestion = {
    id: string;
    question: string;
    options: string[];
    correctOrder: number[]; // indexes representing correct order
  };
  
  export type QuizBank = Record<string, QuizQuestion[]>;
  
  export const quizBank: QuizBank = {
    world: [
      {
        id: "w1",
        question: "Order these countries by GDP (highest to lowest)",
        options: ["USA", "China", "Japan", "India"],
        correctOrder: [0, 1, 2, 3],
      },
      {
        id: "w2",
        question: "Order continents by area (largest to smallest)",
        options: ["Asia", "Africa", "North America", "Europe"],
        correctOrder: [0, 1, 2, 3],
      },
      {
        id: "w3",
        question: "Order continents by area (largest to smallest)",
        options: ["Asia", "Africa", "North America", "Europe"],
        correctOrder: [0, 1, 2, 3],
      },
      {
        id: "w4",
        question: "Order continents by area (largest to smallest)",
        options: ["Asia", "Africa", "North America", "Europe"],
        correctOrder: [0, 1, 2, 3],
      },
      {
        id: "w5",
        question: "Order continents by area (largest to smallest)",
        options: ["Asia", "Africa", "North America", "Europe"],
        correctOrder: [0, 1, 2, 3],
      }
    ],
    india: [
      {
        id: "i1",
        question: "Order Indian states by population (highest to lowest)",
        options: ["Uttar Pradesh", "Maharashtra", "Bihar", "West Bengal"],
        correctOrder: [0, 1, 2, 3],
      },
      {
        id: "i2",
        question: "Order Indian cities by GDP (highest to lowest)",
        options: ["Mumbai", "Delhi", "Bengaluru", "Chennai"],
        correctOrder: [0, 1, 2, 3],
      },
    ],
  };
  