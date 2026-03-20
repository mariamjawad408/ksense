import { describe, it, expect } from "vitest";
import { normalizePatient } from "../../src/normalize/patient.js";

describe("normalizePatient", () => {
  it("normalizes snake_case fields", () => {
    const result = normalizePatient({
      patient_id: "DEMO001",
      name: "TestPatient, John",
      age: 45,
      gender: "M",
      blood_pressure: "120/80",
      temperature: 98.6,
      visit_date: "2024-01-15",
      diagnosis: "Hypertension",
      medications: "DemoMed 10mg",
    });

    expect(result.patientId).toBe("DEMO001");
    expect(result.age).toBe(45);
    expect(result.bloodPressure).toBe("120/80");
    expect(result.temperature).toBe(98.6);
    expect(result.dataIssues).toEqual([]);
  });

  it("normalizes camelCase fields", () => {
    const result = normalizePatient({
      patientId: "DEMO002",
      name: "Smith, Jane",
      age: 67,
      gender: "F",
      bloodPressure: "140/90",
      temperature: 99.2,
      visitDate: "2024-01-16",
      diagnosis: "Diabetes",
      medications: "FakeMed 1000mg",
    });

    expect(result.patientId).toBe("DEMO002");
    expect(result.bloodPressure).toBe("140/90");
    expect(result.dataIssues).toEqual([]);
  });

  it("flags missing fields", () => {
    const result = normalizePatient({
      patient_id: "DEMO003",
      name: "Test",
      gender: "M",
      visit_date: "2024-01-17",
      diagnosis: "None",
      medications: "None",
    });

    expect(result.dataIssues).toContain("missing_age");
    expect(result.dataIssues).toContain("missing_blood_pressure");
    expect(result.dataIssues).toContain("missing_temperature");
  });

  it("flags null fields", () => {
    const result = normalizePatient({
      patient_id: "DEMO004",
      name: "Test",
      age: null,
      gender: "M",
      blood_pressure: null,
      temperature: null,
      visit_date: "2024-01-20",
      diagnosis: "None",
      medications: "None",
    });

    expect(result.dataIssues).toContain("missing_age");
    expect(result.dataIssues).toContain("missing_blood_pressure");
    expect(result.dataIssues).toContain("missing_temperature");
    expect(result.age).toBeNull();
  });

  it("flags empty string fields", () => {
    const result = normalizePatient({
      patient_id: "DEMO005",
      name: "Test",
      age: "",
      gender: "F",
      blood_pressure: "",
      temperature: "",
      visit_date: "2024-01-21",
      diagnosis: "None",
      medications: "None",
    });

    expect(result.dataIssues).toContain("missing_age");
    expect(result.dataIssues).toContain("missing_blood_pressure");
    expect(result.dataIssues).toContain("missing_temperature");
  });
});
