# Cosmic Thinkers 🚀

A bright, kid-friendly interactive Astronomy web app (ages 7–11) built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Lucide Icons**, and the **Google GenAI SDK (`@google/genai`)**.

## Features

- **No Logins Required:** Unlocked classes, star ratings, cached AI lessons, saved theories, APOD guesses, and custom planets all persist automatically in `localStorage`.
- **Today's Real Space Discovery:** Live NASA APOD banner with a 2-sentence kid-friendly summary and an interactive *"What do you think this looks like?"* input box (with automatic fallback to NASA's Image Library if APOD is slow or rate-limited).
- **Sequential 5-Planet Space Map:**
  1. Class 1: **The Sun** (`soleil`) — Unlocked by default
  2. Class 2: **The Moon** (`lune`) — Unlocks after Class 1 (score 2/4+)
  3. Class 3: **Mars** (`mars`) — Unlocks after Class 2 (score 2/4+)
  4. Class 4: **Jupiter** (`jupiter`) — Unlocks after Class 3 (score 2/4+)
  5. Class 5: **Saturn** (`saturne`) — Unlocks after Class 4 (score 2/4+)
- **Zero-Manual-Content Lessons (`/class/[id]`):** Dynamically fetches real scientific data (Solar System OpenData API with optional Bearer key, automatically falling back to live NASA JPL Horizons + Wikipedia REST API when unauthorized) and real NASA `.mp4` videos via the NASA Image and Video Library API, then transforms them into structured story cards, a "What If?" philosophy prompt, and a 4-question quiz using Gemini (`gemini-helium`).
- **Downloadable Space Cinema:** Embedded NASA video player with a same-origin proxy download button (`/api/download-video`) for genuine offline `.mp4` downloads.
- **Chief Astronomer Mentor Journal:** Kids share their cosmic theories with **Captain Vega** (`/api/mentor-reply`), who celebrates imagination, never says the kid is wrong, and shares one extra real NASA fact.
- **Planet Builder Lab (`/game`):** Real-time animated HTML5 Canvas simulation where kids adjust Star Distance, Atmosphere Thickness, and Water Level to create frozen, boiling, desert, ocean, or habitable alien worlds.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and add your keys:
   ```bash
   cp .env.example .env.local
   ```
   - `GEMINI_API_KEY` *(required)* — Used strictly inside `/api/generate-lesson` and `/api/mentor-reply` (and optional APOD kid-friendly summaries).
   - `NASA_API_KEY` *(optional)* — Server-only NASA Open API key for APOD (defaults to `DEMO_KEY`).
   - `SOLAR_SYSTEM_API_KEY` *(optional)* — Free Bearer key from `api.le-systeme-solaire.net/generatekey.html`. When omitted, the app automatically falls back to live NASA JPL Horizons + Wikipedia REST API facts.

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) and start exploring!
