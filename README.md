# Kambaz Quizzes — client

CS5610 Web Development, Fall 2026. Final project by Matthieu Schiermeier (Section 09).

Kambaz is the course's learning management system. This final project adds a **Quizzes** section to it:
- Faculty build quizzes with multiple choice, true/false, and fill-in-the-blank questions, preview them, and publish them.
- Students take published quizzes within the allowed attempts and dates, and see their scores and answers.

| | |
|---|---|
| Live site | https://webdev-client-git-project-schiermeierm.vercel.app |
| Live API | https://webdev-server-project-3pum.onrender.com |
| Server repository | https://github.com/schiermeierm/webdev-server (branch `project`) |
| Design and user guide | [DESIGN.md](DESIGN.md) |

## Demo accounts

| Role | Username | Password |
|---|---|---|
| Faculty | `nick_fury` | `fury123` |
| Student | `iron_man` | `stark123` |

Both are enrolled in course RS101 (Rocket Propulsion). You can also sign up and choose Student or Faculty.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Zustand, Tailwind CSS, axios, and Tiptap for the rich-text editor.
The data comes from the Node/Express + MongoDB server in `webdev-server`.

## Where the quiz code lives

```
app/(kambaz)/courses/[cid]/quizzes/
  page.tsx                 Quiz List (publish toggle, context menu, sort, scores)
  [qid]/page.tsx           Quiz Details (faculty summary + results, student start + last attempt)
  [qid]/edit/              Quiz Editor: Details tab, Questions tab, per-question editor
  [qid]/preview/page.tsx   Faculty preview (graded, not stored)
  [qid]/take/page.tsx      Student attempt (access code, stored)
  QuizTaker.tsx            Quiz-taking UI (one at a time, shuffle, lock, timer)
  AttemptResults.tsx       Answers marked ✓ / ✗ with score
  RichText.tsx             WYSIWYG editor and safe HTML view
  client.ts, utils.ts      API calls and shared rules
app/(kambaz)/store/quizzesStore.ts   Zustand cache and types
```

## Running locally

```bash
npm install
echo "NEXT_PUBLIC_HTTP_SERVER=http://localhost:4000" > .env.local
npm run dev        # http://localhost:3000
```

Start the server first: in `webdev-server`, run `npm run dev`.
