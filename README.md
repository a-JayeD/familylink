# FamilyLink

FamilyLink is a private-first family tree MVP built with Next.js App Router, Prisma, and PostgreSQL.

## Features

- Username/password authentication (secure hash + signed session cookie)
- Personal family tree with structured relationships (`parent_child`, `spouse`)
- Expand/collapse tree UI with lazy API loading
- Privacy controls (`private`, `family`, `public`)
- Public-only search with minor exposure protection
- High-confidence match suggestions with user confirmation flow
- Minimal dashboard with stats + quick add

## Tech Stack

- Next.js 14 + React + TypeScript + Tailwind CSS
- PostgreSQL + Prisma ORM
- Next.js Route Handlers for APIs

## Project Structure

```text
app/
  api/
    auth/{login,signup,logout}
    persons
    tree/[id]
    matches
    search
    settings
  dashboard/
  tree/
  matches/
  profile/[id]/
  settings/
  login/
  signup/
components/
lib/
prisma/
```

## Database Model (Prisma)

Implemented entities:

- `User`: id, username, password_hash, created_at
- `Person`: id, created_by, full_name, gender, birth_year, is_living, profession, marital_status, city, country, photo_url, notes, visibility, created_at
- `Relationship`: id, person_1_id, person_2_id, type (`parent_child` | `spouse`)
- `MatchSuggestion`: id, person_id, matched_person_id, confidence_score, status, created_at

## Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env` from `.env.example`.
3. Generate Prisma client:
   ```bash
   npm run prisma:generate
   ```
4. Run migrations:
   ```bash
   npm run prisma:migrate
   ```
5. Seed sample data:
   ```bash
   npm run prisma:seed
   ```
6. Start app:
   ```bash
   npm run dev
   ```

## Sample Users

- `alice` / `password123`
- `bob` / `password123`

## Notes

- Matching runs after person creation (`runMatchingForPerson`) and only persists scores >= 0.85.
- Tree connection happens only after both sides accept the same match.
- Full address is not stored (only city and country).
- For removal requests, delete owned `Person` profiles through API (`DELETE /api/persons/:id`); cascade deletes relationships/matches.
