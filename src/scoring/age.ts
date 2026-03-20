import { AgeResult } from "../types/index.js";

// Scores age based on thresholds:
// - 0 points for missing or invalid age
// - 1 point for age 65 or younger
// - 2 points for age over 65

export function scoreAge(input: unknown): AgeResult {
  if (input === null || input === undefined) return { score: 0, isValid: false };
  if (typeof input === "string" && input.trim() === "") return { score: 0, isValid: false };

  let value: number;

  if (typeof input === "number") {
    value = input;
  } else if (typeof input === "string") {
    value = Number(input.trim());
  } else {
    return { score: 0, isValid: false };
  }

  if (isNaN(value) || !isFinite(value)) return { score: 0, isValid: false };

  if (value > 65) return { score: 2, isValid: true, value };
  return { score: 1, isValid: true, value };
}
