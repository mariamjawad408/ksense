import { resilientFetch } from "./client.js";
import { RawPatient, PatientListResponse } from "../types/index.js";

const BASE_URL = "https://assessment.ksensetech.com/api";
const PAGE_LIMIT = 20;
const MAX_PAGES = 50;
const MAX_PAGE_RETRIES = 3;

// Fetches all patient records from the API, handling pagination and potential inconsistencies in the response structure. It uses a Map to ensure unique patients based on their ID and implements retries for robustness against transient issues.
export async function fetchAllPatients(apiKey: string): Promise<RawPatient[]> {
  const patientMap = new Map<string, RawPatient>();
  let currentPage = 1;
  let hasNext = true;
  let expectedTotal: number | null = null;
  let totalPages: number | null = null;

  while (hasNext && currentPage <= MAX_PAGES) {
    const url = `${BASE_URL}/patients?page=${currentPage}&limit=${PAGE_LIMIT}`;
    let pageSuccess = false;

    for (let retry = 0; retry < MAX_PAGE_RETRIES; retry++) {
      const response = await resilientFetch(url, {
        method: "GET",
        headers: { "x-api-key": apiKey },
      });

      let body: PatientListResponse;
      try {
        body = (await response.json()) as PatientListResponse;
      } catch {
        console.warn(`Failed to parse JSON for page ${currentPage}, retrying...`);
        continue;
      }

      if (!body || !body.data || !body.pagination) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        continue;
      }

      if (body.pagination.total && expectedTotal === null) {
        expectedTotal = body.pagination.total;
        totalPages = body.pagination.totalPages;
      }

      const patients = extractPatients(body.data);

      if (patients.length === 0 && body.pagination.hasNext) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        continue;
      }

      for (const patient of patients) {
        const patientId = getPatientId(patient);
        patientMap.set(patientId ?? `__unknown_${patientMap.size}`, patient);
      }

      hasNext = body.pagination.hasNext ?? false;
      pageSuccess = true;
      break;
    }

    if (!pageSuccess && totalPages && currentPage < totalPages) {
      hasNext = true;
    }

    currentPage++;
  }

  if (expectedTotal && patientMap.size < expectedTotal) {
    const pages = totalPages ?? Math.ceil(expectedTotal / PAGE_LIMIT);

    for (let page = 1; page <= pages; page++) {
      const url = `${BASE_URL}/patients?page=${page}&limit=${PAGE_LIMIT}`;
      try {
        const response = await resilientFetch(url, {
          method: "GET",
          headers: { "x-api-key": apiKey },
        });

        const body = (await response.json()) as PatientListResponse;
        if (body?.data && body?.pagination) {
          for (const patient of extractPatients(body.data)) {
            const patientId = getPatientId(patient);
            if (patientId && !patientMap.has(patientId)) {
              patientMap.set(patientId, patient);
            }
          }
        }
      } catch {
        console.warn(`Failed to fetch page ${page} during final consistency check.`);
      }

      if (patientMap.size >= expectedTotal) break;
    }
  }

  const finalPatients = Array.from(patientMap.values());
  console.log(`Fetched ${finalPatients.length} patients`);
  return finalPatients;
}

function getPatientId(record: RawPatient): string | null {
  const value = record["patient_id"] ?? record["patientId"] ?? record["patientid"] ?? record["id"];
  return value ? String(value) : null;
}

function extractPatients(data: unknown): RawPatient[] {
  if (Array.isArray(data)) {
    const result: RawPatient[] = [];
    for (const item of data) {
      if (Array.isArray(item)) {
        result.push(...item);
      } else if (item && typeof item === "object") {
        result.push(item as RawPatient);
      }
    }
    return result;
  }

  if (data && typeof data === "object") {
    return [data as RawPatient];
  }

  return [];
}
