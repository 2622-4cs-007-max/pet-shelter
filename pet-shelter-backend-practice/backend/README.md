# Pet Shelter API (practice backend)

Express API for the Pet Shelter practice task. It uses Supabase as the database.

## Setup

1. Install Node.js.
2. Open a terminal in this folder.
3. Run `npm install`.
4. Copy `.env.example` to a new file named `.env`.
5. Add your Supabase Project URL and server-side Secret API Key to `.env`.
6. Make sure your Supabase `pets` table has the required columns.
7. Run `npm run dev` or `npm start`.

The API runs at `http://localhost:5000`.

## Environment variables

```env
SUPABASE_URL=your_project_url
SUPABASE_KEY=your_supabase_secret_key
PORT=5000
FRONTEND_URL=http://localhost:5173
```

Never commit `.env`. The `.gitignore` file excludes it.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/pets` | List pets; optional `species` and `status` filters |
| GET | `/api/pets/:id` | Get one pet |
| POST | `/api/pets` | Add a pet |
| PATCH | `/api/pets/:id` | Update supplied fields |
| DELETE | `/api/pets/:id` | Delete a pet |
| GET | `/api/pets/stats` | Return total, available and adopted counts |

The API uses `arrivalDate` in JSON and maps it to the Supabase `arrival_date` column.
