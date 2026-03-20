import { fetchAllPatients } from "./api/paginator.js";
import { submitAssessment } from "./api/submit.js";
import { normalizePatients } from "./normalize/patient.js";
import { classifyPatients } from "./scoring/classify.js";

const API_KEY = process.env.API_KEY;

// Main execution flow
async function main(): Promise<void> {

  // Validate API key presence
  if (!API_KEY) {
    throw new Error("Missing API_KEY inside of .env file.");
  }

  const rawPatients = await fetchAllPatients(API_KEY);
  const patients = normalizePatients(rawPatients);
  const alerts = classifyPatients(patients);

  console.log(`High-risk: [${alerts.highRiskPatients.join(", ")}]`);
  console.log(`Fever:     [${alerts.feverPatients.join(", ")}]`);
  console.log(`Data:      [${alerts.dataQualityIssues.join(", ")}]`);

  await submitAssessment(API_KEY, alerts);
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
