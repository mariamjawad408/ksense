import { RawPatient, NormalizedPatient } from "../types/index.js";

// Normalizes raw patient data by mapping various possible field names to a consistent structure.
const FIELD_MAPS: Record<string, string[]> = {
  patientId: ["patient_id", "patientId", "patientid", "id", "patient_Id"],
  name: ["name", "patient_name", "patientName", "fullName", "full_name"],
  age: ["age", "patient_age", "patientAge"],
  gender: ["gender", "sex", "patient_gender"],
  bloodPressure: ["blood_pressure", "bloodPressure", "bp", "bloodpressure", "blood_Pressure"],
  temperature: ["temperature", "temp", "body_temperature", "bodyTemperature"],
  visitDate: ["visit_date", "visitDate", "date", "visitdate", "visit_Date"],
  diagnosis: ["diagnosis", "diag", "patient_diagnosis"],
  medications: ["medications", "medication", "meds", "patient_medications"],
};

function findField(raw: RawPatient, candidates: string[]): unknown {
  for (const key of candidates) {
    if (key in raw) return raw[key];
  }

  const lowerMap = new Map<string, string>();
  for (const key of Object.keys(raw)) {
    lowerMap.set(key.toLowerCase(), key);
  }
  for (const candidate of candidates) {
    const actual = lowerMap.get(candidate.toLowerCase());
    if (actual !== undefined) return raw[actual];
  }

  return undefined;
}

function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || value === "";
}

export function normalizePatient(raw: RawPatient): NormalizedPatient {
  const dataIssues: string[] = [];

  const patientId = findField(raw, FIELD_MAPS.patientId);
  const name = findField(raw, FIELD_MAPS.name);
  const age = findField(raw, FIELD_MAPS.age);
  const gender = findField(raw, FIELD_MAPS.gender);
  const bloodPressure = findField(raw, FIELD_MAPS.bloodPressure);
  const temperature = findField(raw, FIELD_MAPS.temperature);
  const visitDate = findField(raw, FIELD_MAPS.visitDate);
  const diagnosis = findField(raw, FIELD_MAPS.diagnosis);
  const medications = findField(raw, FIELD_MAPS.medications);

  if (isEmpty(patientId)) dataIssues.push("missing_patient_id");
  if (isEmpty(name)) dataIssues.push("missing_name");
  if (isEmpty(age)) dataIssues.push("missing_age");
  if (isEmpty(bloodPressure)) dataIssues.push("missing_blood_pressure");
  if (isEmpty(temperature)) dataIssues.push("missing_temperature");

  return {
    patientId: String(patientId ?? "UNKNOWN"),
    name: String(name ?? ""),
    age,
    gender: String(gender ?? ""),
    bloodPressure,
    temperature,
    visitDate: String(visitDate ?? ""),
    diagnosis: String(diagnosis ?? ""),
    medications: String(medications ?? ""),
    dataIssues,
  };
}

export function normalizePatients(rawPatients: RawPatient[]): NormalizedPatient[] {
  return rawPatients.map(normalizePatient);
}
