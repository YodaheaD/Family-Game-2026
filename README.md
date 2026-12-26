# Family Trivia Board

Host-controlled trivia board game built with Next.js App Router. The gamesmaster authors questions, starts a game with player names, picks board cells, reveals the question and answer, and awards points.

## Stack

- Next.js App Router, Server Components, and Server Actions
- shadcn/ui components with the default look
- Azure Table Storage and Azure Blob Storage
- Local default: Azurite (`UseDevelopmentStorage=true`)

Tables and the photo container are created on startup (`instrumentation.ts`) and again on first use (`createIfNotExists` / `createTable` with conflict ignored). Azure is not provisioned by this repo.

## Storage

Connection string (see `.env.example`):

```
AZURE_STORAGE_CONNECTION_STRING=UseDevelopmentStorage=true
AZURE_STORAGE_BLOB_PUBLIC_URL=http://127.0.0.1:10000/devstoreaccount1
```

| Resource | Name | Purpose |
| --- | --- | --- |
| Table | `topics` | Topic names used as board columns |
| Table | `questions` | Question text, value, four answers, optional photo blob name |
| Table | `games` | Game status, phase, current question, shuffled answers, used question ids |
| Table | `players` | Player names and scores, partitioned by game id |
| Blob container | `questionphotos` | Optional question photos (public blob access for local display) |

Azurite endpoints used by the development connection string:

- Blob: `http://127.0.0.1:10000`
- Queue: `http://127.0.0.1:10001`
- Table: `http://127.0.0.1:10002`

## Run with Azurite

1. Start Azurite so blob and table services are listening (defaults above).
2. Install dependencies: `npm install`
3. Start the app: `npm run dev`
4. Open [http://localhost:3000](http://localhost:3000)

If Azurite is not running, pages that read or write storage will fail until the emulator is available. Tables and `questionphotos` are created automatically once Azurite is reachable.

## Game flow

1. Author questions at `/questions/new` (existing or new topic, value 100–500, optional photo, description, correct answer, three wrong answers), or use **Add with CSV**.
2. Start a game at `/games/new` and enter player names.
3. On the board, topics are columns and values are rows. The host selects the cell players want.
4. Opening a question immediately shows the question and the shuffled answers labeled A, B, C, D so players can hold up a letter. The correct answer is not marked yet.
5. Host controls: **Go Back** (returns to the board and leaves the question unused) or **Reveal answer**, then **Next**.
6. After Next, the host is asked **Who got the answer correct?** Selected players receive the question value. Nobody is allowed.
7. Scores stay visible. Used questions are marked. The host can end the game and see the winner.

## CSV import

On `/questions/new`, paste CSV text into **Add with CSV** and click **Add**. Photos are not part of the CSV. The import is all-or-nothing: if any check fails, the errors are shown and no questions or topics from that paste are saved.

Header (required, exact names and order):

```
topic,value,description,correctAnswer,wrongAnswer1,wrongAnswer2,wrongAnswer3
```

Example row:

```
Science,100,What planet is closest to the Sun?,Mercury,Venus,Earth,Mars
```

If a field contains a comma or quote, wrap it in double quotes and escape inner quotes by doubling them.

Validation rules:

- The paste must include the header and at least one question row.
- Required columns: `topic`, `value`, `description`, `correctAnswer`, `wrongAnswer1`, `wrongAnswer2`, `wrongAnswer3`. Extra columns are rejected.
- `topic`, `description`, and all four answers must be non-empty.
- `value` must be `100`, `200`, `300`, `400`, or `500`.
- The four answers on a row must be different.
- A topic may have only one question per value. The CSV is rejected if that topic+value already exists in storage, or if the paste repeats the same topic+value. Topic matching ignores case.
- Quoted fields and commas inside quotes are supported.

## Routes

- `/` home
- `/questions` question bank
- `/questions/new` authoring
- `/games/new` player names
- `/games/[gameId]` board and scores
- `/games/[gameId]/question/[questionId]` reveal and scoring
- `/games/[gameId]/winner` end of game

## Assumptions

- One host browser runs the game; players answer by holding up a letter.
- Multiple players can be marked correct for the same question.
- If a topic has more than one unused question at the same value, the board opens the first unused one.
- Photos are optional and stored in Blob Storage; the container is created with blob public access so Azurite can serve them.
- Palette CSS variables use Boston Celtics green, white, and gold. shadcn components are otherwise unmodified.
