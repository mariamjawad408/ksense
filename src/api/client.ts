import { FetchOptions } from "../types/index.js";

const RETRYABLE_CODES = new Set([429, 500, 503]);

function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function getDelay(attempt: number, baseDelay: number, maxDelay: number): number {
  return Math.random() * Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
}

// Performs a fetch request with retries and exponential backoff for transient errors. It handles HTTP status codes that indicate temporary issues (like 429, 500, 503) and network errors, implementing a delay strategy to avoid overwhelming the server. The function throws an error if the maximum number of retries is exceeded or if it encounters non-retryable errors.
export async function resilientFetch(
  url: string,
  init: RequestInit,
  options?: FetchOptions
): Promise<Response> {
  const maxRetries = options?.maxRetries ?? 5;
  const baseDelay = options?.baseDelayMs ?? 1000;
  const maxDelay = options?.maxDelayMs ?? 15000;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, init);

      if (response.ok) return response;

      if (!RETRYABLE_CODES.has(response.status)) {
        const body = await response.text().catch(() => "");
        throw new Error(`HTTP ${response.status}: ${body}`);
      }

      if (attempt >= maxRetries) {
        throw new Error(`Max retries exceeded. Status: ${response.status}`);
      }

      let delayMs = getDelay(attempt, baseDelay, maxDelay);

      if (response.status === 429) {
        const retryAfter = response.headers.get("Retry-After");
        if (retryAfter) {
          const seconds = parseInt(retryAfter, 10);
          delayMs = isNaN(seconds)
            ? Math.max(0, new Date(retryAfter).getTime() - Date.now())
            : seconds * 1000;
        }
      }

      await sleep(delayMs);
    } catch (error) {
      if (error instanceof TypeError) {
        lastError = error;
        if (attempt >= maxRetries) {
          throw new Error(`Max retries exceeded: ${error.message}`);
        }
        await sleep(getDelay(attempt, baseDelay, maxDelay));
      } else {
        throw error;
      }
    }
  }

  throw lastError ?? new Error("Exhausted retries");
}
