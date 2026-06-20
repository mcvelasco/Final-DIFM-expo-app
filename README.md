# Do It For Me 🎙️

A "Do It For Me" mobile app for lazy people. Hold one big button, speak a request like
_"My sink is leaking and I need tacos"_, and the app transcribes it, parses it into
structured actions, and saves it to Supabase.

Built with **Expo (Managed Workflow) + TypeScript + NativeWind (Tailwind) + Supabase**.

# Do It For Me 🎙️

A "Do It For Me" mobile app for lazy people. Hold one big button, speak a request like
_"My sink is leaking and I need tacos"_, and the app transcribes it straight into an
editable note, parses it into a checklist, and saves it to Supabase.

Built with **Expo (Managed Workflow) + TypeScript + NativeWind (Tailwind) + Supabase**.

## ✨ Features

- **Hold-to-Speak Lazy Button** — a massive animated mic with press-scaling, a breathing
  pulse, and expanding "listening" wave rings. Haptic feedback on press.
- **Voice → Editable Note** — records audio with `expo-av`, transcribes it (Whisper-compatible
  API, with a built-in demo fallback), and saves the transcript directly as the note's text.
- **Full Notes CRUD** — every note can be **edited** (rewrite the text, add/remove/edit
  checklist items), **updated** (tap a checklist circle to toggle done, instantly saved), and
  **deleted** (with a confirmation prompt) from the History tab.
- **Task History** — a card-based list from Supabase with status badges
  ("Parsing…", "Done") and a readable, tappable checklist of the parsed actions.
- **Cozy dark theme** — deep slate backgrounds with soft amber + pastel purple accents.

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# then fill in your Supabase URL + anon key (see below)

# 3. Run it
npm start          # then press i (iOS), a (Android), or scan the QR with Expo Go
```

## 🗄️ Supabase Setup

1. Create a project at [supabase.com](https://supabase.com).
2. In **Project Settings → API**, copy the **Project URL** and **anon public** key into `.env`:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
3. Open **SQL Editor**, paste the contents of [`supabase/schema.sql`](./supabase/schema.sql),
   and run it. This creates the `profiles` and `tasks` tables, indexes, RLS policies, and a
   demo user so the app works before you add authentication.
4. Restart the Expo dev server so the env vars load.

## 🤖 Optional: Real Transcription

Without an API key, the app returns randomized demo transcriptions so the full flow works.
To use real speech-to-text, add to `.env`:

```
EXPO_PUBLIC_TRANSCRIBE_API_KEY=sk-...
EXPO_PUBLIC_TRANSCRIBE_URL=https://api.openai.com/v1/audio/transcriptions
```

Any OpenAI Whisper-compatible endpoint works (OpenAI, Groq, etc.).

## 📁 Project Structure

```
App.tsx                     App entry (providers + navigation)
src/
  components/
    MicButton.tsx            Hold-to-speak animated button
    TaskCard.tsx              Note card: text + tappable checklist
    StatusBadge.tsx           Status pill
    NoteEditModal.tsx         Edit notes text, checklist items, delete
  hooks/useRecorder.ts       expo-av recording lifecycle + permissions
  lib/
    supabaseClient.ts         Supabase client initialization
    transcribe.ts              Audio → text (Whisper/Groq, with demo fallback)
    parseRequest.ts            Text → structured ParsedAction[]
    tasks.ts                   Supabase CRUD: fetch/create/update/delete tasks
  navigation/RootNavigator.tsx Bottom-tab navigator
  screens/
    HomeScreen.tsx             Lazy Button: record → transcribe → save as note
    HistoryScreen.tsx          List, edit, toggle, and delete notes
  theme/colors.ts              Shared palette
  types/index.ts                Profile, Task, ParsedAction types
supabase/schema.sql           Database schema + RLS
```

## ✏️ Editing, Updating & Deleting Notes

- **Edit**: tap any note card in the **Notes** tab to open the edit modal. You can rewrite
  the note's text and edit, add, or remove individual checklist items, then **Save Changes**.
- **Update**: tap a checklist item's circle on the card to mark it done/not done — this saves
  immediately without opening the modal.
- **Delete**: inside the edit modal, tap **Delete** and confirm. This permanently removes the
  note from Supabase.

The text you speak is saved directly into the note's editable `notes` field (it's not a
separate read-only transcript) — editing it never touches what was originally said, since
that's kept separately in `raw_voice_text` for reference.

## 🔌 Wiring Up Real Automation

The `parseRequest` function currently uses a keyword heuristic. Swap it for an LLM call
(OpenAI/Groq) that returns structured JSON actions, then trigger your real integrations
(plumber booking, food ordering, etc.) and update each task's `status` via
`updateTaskStatus`.
