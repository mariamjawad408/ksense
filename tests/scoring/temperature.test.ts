import { describe, it, expect } from "vitest";
import { scoreTemp } from "../../src/scoring/temperature.js";

describe("scoreTemp", () => {
  it("scores normal temperatures", () => {
    expect(scoreTemp(97.0)).toEqual({ score: 0, isValid: true, value: 97.0 });
    expect(scoreTemp(98.6)).toEqual({ score: 0, isValid: true, value: 98.6 });
    expect(scoreTemp(99.5)).toEqual({ score: 0, isValid: true, value: 99.5 });
  });

  it("scores low fever", () => {
    expect(scoreTemp(99.6)).toEqual({ score: 1, isValid: true, value: 99.6 });
    expect(scoreTemp(100.0)).toEqual({ score: 1, isValid: true, value: 100.0 });
    expect(scoreTemp(100.9)).toEqual({ score: 1, isValid: true, value: 100.9 });
  });

  it("scores high fever", () => {
    expect(scoreTemp(101.0)).toEqual({ score: 2, isValid: true, value: 101.0 });
    expect(scoreTemp(103.5)).toEqual({ score: 2, isValid: true, value: 103.5 });
  });

  it("handles string values", () => {
    expect(scoreTemp("99.6")).toEqual({ score: 1, isValid: true, value: 99.6 });
    expect(scoreTemp("101.5")).toEqual({ score: 2, isValid: true, value: 101.5 });
  });

  it("returns invalid for bad data", () => {
    expect(scoreTemp(null)).toEqual({ score: 0, isValid: false });
    expect(scoreTemp(undefined)).toEqual({ score: 0, isValid: false });
    expect(scoreTemp("")).toEqual({ score: 0, isValid: false });
    expect(scoreTemp("TEMP_ERROR")).toEqual({ score: 0, isValid: false });
    expect(scoreTemp("invalid")).toEqual({ score: 0, isValid: false });
  });
});
