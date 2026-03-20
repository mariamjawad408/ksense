import { NormalizedPatient, AlertLists } from "../types/index.js";
import { scoreBP } from "./bloodPressure.js";
import { scoreTemp } from "./temperature.js";
import { scoreAge } from "./age.js";

// Classifies patients into alert lists based on their scores and data quality issues:
// - High-risk patients: total score of 5 or more
// - Fever patients: temperature score of 1 or 2 (99.6°F or higher)
// - Data quality issues: any invalid scores for blood pressure, temperature, or age

export function classifyPatients(patients: NormalizedPatient[]): AlertLists {
  const highRiskPatients: string[] = [];
  const feverPatients: string[] = [];
  const dataQualityIssues: string[] = [];

  for (const patient of patients) {
    const bloodPressure = scoreBP(patient.bloodPressure);
    const temperature = scoreTemp(patient.temperature);
    const ageResult = scoreAge(patient.age);

    const issues = [...patient.dataIssues];
    if (!bloodPressure.isValid) issues.push("invalid_blood_pressure");
    if (!temperature.isValid) issues.push("invalid_temperature");
    if (!ageResult.isValid) issues.push("invalid_age");
    const uniqueIssues = [...new Set(issues)];

    const totalScore = bloodPressure.score + temperature.score + ageResult.score;
    const hasFever = temperature.isValid && temperature.value !== undefined && temperature.value >= 99.6;

    if (totalScore >= 5) highRiskPatients.push(patient.patientId);
    if (hasFever) feverPatients.push(patient.patientId);
    if (uniqueIssues.length > 0) dataQualityIssues.push(patient.patientId);
  }

  return { highRiskPatients, feverPatients, dataQualityIssues };
}
