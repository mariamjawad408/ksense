import { TempResult } from "../types/index.js";

// Scores temperature based on thresholds:
// - 0 points for normal (<99.6°F)
// - 1 point for low-grade fever (99.6°F to <101.0°F)
// - 2 points for high fever (≥101.0°F)

export function scoreTemp(input: unknown): TempResult {
  if (input === null || input === undefined) return { score: 0, isValid: false };
  if (typeof input === "string" && input.trim() === "") return { score: 0, isValid: false };

  let value: number;

  if (typeof input === "number") {
    value = input;
  } else if (typeof input === "string") {
    const sanitized = input
      .replace(/[°℉℃FfCc\s]/g, "")
      .trim();
    value = Number(sanitized);
  } else {
    return { score: 0, isValid: false };
  }

  if (isNaN(value) || !isFinite(value)) return { score: 0, isValid: false };
  if (value >= 101.0) return { score: 2, isValid: true, value };
  if (value >= 99.6) return { score: 1, isValid: true, value };

  return { score: 0, isValid: true, value };
}
