import { BPResult } from "../types/index.js";

// Scores blood pressure based on thresholds:
// - 0 points for normal (systolic <120 and diastolic <80)
// - 1 point for elevated (systolic 120-129 and diastolic <80)
// - 2 points for hypertension stage 1 (systolic 130-139 or diastolic 80-89)
// - 3 points for hypertension stage 2 (systolic ≥140 or diastolic ≥90)
// The final score is the higher of the systolic and diastolic classifications.

export function scoreBP(input: unknown): BPResult {
  if (input === null || input === undefined) return { score: 0, isValid: false };

  const text = String(input).trim();
  if (text === "" || text.toLowerCase() === "n/a" || text.toLowerCase() === "invalid") {
    return { score: 0, isValid: false };
  }

  if (!text.includes("/")) return { score: 0, isValid: false };

  const parts = text.split("/");
  if (parts.length !== 2) return { score: 0, isValid: false };

  const systolicText = parts[0].trim();
  const diastolicText = parts[1].trim();
  if (systolicText === "" || diastolicText === "") return { score: 0, isValid: false };

  const systolic = Number(systolicText);
  const diastolic = Number(diastolicText);
  if (isNaN(systolic) || isNaN(diastolic)) return { score: 0, isValid: false };

  const score = Math.max(classifySystolic(systolic), classifyDiastolic(diastolic));
  return { score, isValid: true, systolic, diastolic };
}

function classifySystolic(value: number): number {
  if (value >= 140) return 4;
  if (value >= 130) return 3;
  if (value >= 120) return 2;
  return 1;
}

function classifyDiastolic(value: number): number {
  if (value >= 90) return 4;
  if (value >= 80) return 3;
  return 1;
}
