import { describe, it, expect } from "vitest";
import { scoreBP } from "../../src/scoring/bloodPressure.js";

describe("scoreBP", () => {
  it("scores normal BP", () => {
    expect(scoreBP("119/79")).toEqual({ score: 1, isValid: true, systolic: 119, diastolic: 79 });
    expect(scoreBP("110/70")).toEqual({ score: 1, isValid: true, systolic: 110, diastolic: 70 });
  });

  it("scores elevated BP", () => {
    expect(scoreBP("120/79")).toEqual({ score: 2, isValid: true, systolic: 120, diastolic: 79 });
    expect(scoreBP("129/75")).toEqual({ score: 2, isValid: true, systolic: 129, diastolic: 75 });
  });

  it("scores stage 1 BP", () => {
    expect(scoreBP("130/80")).toEqual({ score: 3, isValid: true, systolic: 130, diastolic: 80 });
    expect(scoreBP("135/85")).toEqual({ score: 3, isValid: true, systolic: 135, diastolic: 85 });
    expect(scoreBP("139/89")).toEqual({ score: 3, isValid: true, systolic: 139, diastolic: 89 });
  });

  it("scores stage 2 BP", () => {
    expect(scoreBP("140/90")).toEqual({ score: 4, isValid: true, systolic: 140, diastolic: 90 });
    expect(scoreBP("160/100")).toEqual({ score: 4, isValid: true, systolic: 160, diastolic: 100 });
  });

  it("uses higher stage when systolic and diastolic differ", () => {
    expect(scoreBP("120/80")).toEqual({ score: 3, isValid: true, systolic: 120, diastolic: 80 });
    expect(scoreBP("145/75")).toEqual({ score: 4, isValid: true, systolic: 145, diastolic: 75 });
    expect(scoreBP("115/95")).toEqual({ score: 4, isValid: true, systolic: 115, diastolic: 95 });
  });

  it("returns invalid for bad data", () => {
    expect(scoreBP(null)).toEqual({ score: 0, isValid: false });
    expect(scoreBP(undefined)).toEqual({ score: 0, isValid: false });
    expect(scoreBP("")).toEqual({ score: 0, isValid: false });
    expect(scoreBP("150/")).toEqual({ score: 0, isValid: false });
    expect(scoreBP("/90")).toEqual({ score: 0, isValid: false });
    expect(scoreBP("INVALID")).toEqual({ score: 0, isValid: false });
    expect(scoreBP("N/A")).toEqual({ score: 0, isValid: false });
  });
});
