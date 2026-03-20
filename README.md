# Healthcare API Risk Assessment

This is my solution for the DemoMed Healthcare API coding assessment. It pulls patient data from a paginated API, cleans up the messy response formats, scores patients based on health thresholds, and sends the results back for grading.

## What I Used

- Node.js 20+
- TypeScript
- Vitest for testing
- Built-in `fetch` — no extra HTTP libraries needed

## Getting Started

```bash
npm install

# Add your API key
echo "API_KEY=your_api_key_here" > .env
```

## Running It

```bash
# Build and run in one step
npm run dev

# Or separately
npm run build
npm start
```

## Tests

```bash
npm test

# Watch mode
npm run test:watch
```

## How It Works

There are four main steps:

### 1. Fetch Patients

Grabs all patients from `GET /api/patients`, 20 at a time. The API can be a bit unreliable, so the client handles:

- **Rate limits and server errors** — it backs off and retries automatically
- **Bad responses** — if a page comes back malformed, it retries a few times
- **Duplicates** — tracks patient IDs so nobody gets counted twice
- **Missing patients** — if the count doesn't match what the API says, it re-fetches

### 2. Normalize the Data

The API isn't consistent with field names — sometimes it's `snake_case`, sometimes `camelCase`, sometimes something else entirely. This step maps everything to one clean format and flags anything that's missing or empty.

### 3. Score and Classify

Each patient gets a score based on three things:

**Blood Pressure:**

- Normal → 1 point
- Elevated → 2 points
- Stage 1 Hypertension → 3 points
- Stage 2 Hypertension → 4 points

**Temperature:**

- Normal (under 99.6°F) → 0
- Low fever (99.6–100.9°F) → 1
- High fever (101°F+) → 2

**Age:**

- 65 or younger → 1
- Over 65 → 2

Then patients get sorted into alert lists:

- **High-Risk** — total score of 5 or more
- **Fever** — temp at or above 99.6°F
- **Data Quality Issues** — anything with missing or bad data

### 4. Submit

Sends the final lists to `POST /api/submit-assessment` and gets back a score with feedback.

## Environment Variables

You just need one — your API key:

```
API_KEY=your_api_key_here
```

Drop it in a `.env` file. It gets picked up automatically and is git-ignored.
