// Interface definitions for patient data and API responses

export interface RawPatient {
  [key: string]: unknown;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface PatientListResponse {
  data: RawPatient[] | RawPatient;
  pagination: PaginationInfo;
  metadata?: {
    timestamp: string;
    version: string;
    requestId: string;
  };
}

export interface NormalizedPatient {
  patientId: string;
  name: string;
  age: unknown;
  gender: string;
  bloodPressure: unknown;
  temperature: unknown;
  visitDate: string;
  diagnosis: string;
  medications: string;
  dataIssues: string[];
}

export interface BPResult {
  score: number;
  isValid: boolean;
  systolic?: number;
  diastolic?: number;
}

export interface TempResult {
  score: number;
  isValid: boolean;
  value?: number;
}

export interface AgeResult {
  score: number;
  isValid: boolean;
  value?: number;
}

export interface AlertLists {
  highRiskPatients: string[];
  feverPatients: string[];
  dataQualityIssues: string[];
}

export interface SubmissionPayload {
  high_risk_patients: string[];
  fever_patients: string[];
  data_quality_issues: string[];
}

export interface SubmissionBreakdown {
  score: number;
  max: number;
  correct: number;
  submitted: number;
  matches: number;
}

export interface SubmissionResult {
  success: boolean;
  message: string;
  results: {
    score: number;
    percentage: number;
    status: string;
    breakdown: {
      high_risk: SubmissionBreakdown;
      fever: SubmissionBreakdown;
      data_quality: SubmissionBreakdown;
    };
    feedback: {
      strengths: string[];
      issues: string[];
    };
    attempt_number: number;
    remaining_attempts: number;
    is_personal_best: boolean;
    can_resubmit: boolean;
  };
}

export interface FetchOptions {
  maxRetries?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
}
