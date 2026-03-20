import { resilientFetch } from "./client.js";
import { AlertLists, SubmissionPayload, SubmissionResult } from "../types/index.js";

const BASE_URL = "https://assessment.ksensetech.com/api";

// Submits the classified patient lists to the API and returns the assessment results, including score breakdown and feedback.
export async function submitAssessment(
  apiKey: string,
  alerts: AlertLists
): Promise<SubmissionResult> {
  const payload: SubmissionPayload = {
    high_risk_patients: alerts.highRiskPatients,
    fever_patients: alerts.feverPatients,
    data_quality_issues: alerts.dataQualityIssues,
  };

  const response = await resilientFetch(
    `${BASE_URL}/submit-assessment`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify(payload),
    },
    { maxRetries: 3 }
  );

  const result = (await response.json()) as SubmissionResult;

  console.log(`\nScore: ${result.results.score}/100 (${result.results.percentage}%) — ${result.results.status}`);
  console.log(`Attempt ${result.results.attempt_number}, ${result.results.remaining_attempts} remaining`);

  const { breakdown } = result.results;
  console.log(`  High Risk: ${breakdown.high_risk.matches}/${breakdown.high_risk.correct} correct, ${breakdown.high_risk.submitted} submitted`);
  console.log(`  Fever:     ${breakdown.fever.matches}/${breakdown.fever.correct} correct, ${breakdown.fever.submitted} submitted`);
  console.log(`  Data:      ${breakdown.data_quality.matches}/${breakdown.data_quality.correct} correct, ${breakdown.data_quality.submitted} submitted`);

  for (const message of [...result.results.feedback.strengths, ...result.results.feedback.issues]) {
    console.log(`  ${message}`);
  }

  return result;
}
