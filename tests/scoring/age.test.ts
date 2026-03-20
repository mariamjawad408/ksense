import { describe, it, expect } from "vitest";
import { scoreAge } from "../../src/scoring/age.js";

describe("scoreAge", () => {
  it("scores under 40", () => {
    expect(scoreAge(25)).toEqual({ score: 1, isValid: true, value: 25 });
    expect(scoreAge(39)).toEqual({ score: 1, isValid: true, value: 39 });
  });

  it("scores 40-65", () => {
    expect(scoreAge(40)).toEqual({ score: 1, isValid: true, value: 40 });
    expect(scoreAge(50)).toEqual({ score: 1, isValid: true, value: 50 });
    expect(scoreAge(65)).toEqual({ score: 1, isValid: true, value: 65 });
  });

  it("scores over 65", () => {
    expect(scoreAge(66)).toEqual({ score: 2, isValid: true, value: 66 });
    expect(scoreAge(80)).toEqual({ score: 2, isValid: true, value: 80 });
  });

  it("handles string values", () => {
    expect(scoreAge("45")).toEqual({ score: 1, isValid: true, value: 45 });
    expect(scoreAge("70")).toEqual({ score: 2, isValid: true, value: 70 });
  });

  it("returns invalid for bad data", () => {
    expect(scoreAge(null)).toEqual({ score: 0, isValid: false });
    expect(scoreAge(undefined)).toEqual({ score: 0, isValid: false });
    expect(scoreAge("")).toEqual({ score: 0, isValid: false });
    expect(scoreAge("fifty-three")).toEqual({ score: 0, isValid: false });
    expect(scoreAge("unknown")).toEqual({ score: 0, isValid: false });
  });
});
