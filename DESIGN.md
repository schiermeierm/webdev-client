# Kambaz Quizzes — Design and User Guide

CS5610 Web Development, Fall 2026 — Final Project
Matthieu Schiermeier (Section 09)

- Client: https://github.com/schiermeierm/webdev-client (branch `project`)
- Server: https://github.com/schiermeierm/webdev-server (branch `project`)

## 1. Goals

Kambaz Quizzes adds Canvas-style quizzes to the Kambaz learning platform built during the
semester. Faculty build quizzes for their courses, preview them, and publish them. Students take
published quizzes within the allowed attempts and dates and see their scores afterwards.
Everything is saved in MongoDB, so the work is still there after a refresh, sign-out, or redeploy.

## 2. Architecture

```
Browser (Next.js 16 / React 19, Zustand, Tailwind)  ──axios, session cookie──▶
Node.js / Express 5 (express-session, CORS)  ──Mongoose──▶  MongoDB Atlas
```

- **Client** (Vercel). App Router pages under `app/(kambaz)/courses/[cid]/quizzes`.
  - `client.ts` makes every quiz HTTP call.
  - `store/quizzesStore.ts` is a Zustand cache of the course's quizzes. The server is the
    source of truth.
  - `utils.ts` holds the shared rules: availability text, points totals, and date conversion.
- **Server** (Render). It is split into routes, DAOs, and models, as in the assignments.
  - `Kambaz/Quizzes` holds the quiz schema, DAO, and routes, plus `grading.ts`.
  - `Kambaz/Attempts` stores the students' submitted attempts.
- **Authorization.** The server reads the signed-in user from the session.
  - FACULTY, TA, and ADMIN may create, edit, publish, preview, and delete quizzes.
  - Students only see published quizzes, and never see the answer key until grading allows it.
  - The client hides the same controls, but the server checks every request again.

## 3. Data model

| Collection | Key fields |
|---|---|
| `quizzes` | `_id`, `course`, `title`, `description` (HTML), `quizType`, `assignmentGroup`, `shuffleAnswers`, `timeLimit`, `multipleAttempts`, `howManyAttempts`, `showCorrectAnswers`, `accessCode`, `oneQuestionAtATime`, `webcamRequired`, `lockQuestionsAfterAnswering`, `dueDate`, `availableDate`, `untilDate`, `published`, `questions[]` |
| `questions` (embedded in a quiz) | `_id`, `type` (MULTIPLE_CHOICE, TRUE_FALSE, FILL_IN_BLANK), `title`, `points`, `question` (HTML), `choices[] {_id, text, correct}`, `correctAnswer`, `answers[]`, `caseInsensitive` |
| `attempts` | `_id`, `quiz`, `course`, `user`, `attemptNumber`, `answers[] {questionId, answer, correct, pointsEarned}`, `score`, `totalPoints`, `submittedAt` |

Relationships:

- A course has many quizzes.
- A quiz has many questions.
- A user has many attempts.
- An attempt belongs to one quiz and one user.

`(quiz, user, attemptNumber)` is a unique index. If two submissions arrive at the same moment,
they cannot both use the same attempt.

## 4. Design decisions

- **Questions are embedded in the quiz.** They are always read, edited, and saved together.
  The editor keeps a local draft, and **Save** writes the whole quiz in one request.
- **Grading happens on the server.** Students never get the answer key in the quiz they take,
  and scores cannot be faked from the browser. Faculty preview uses the same grader through
  `POST /api/quizzes/:id/preview`, which stores nothing.
- **Dates are stored as ISO (UTC) timestamps.** The browser converts them to and from local time
  for the `datetime-local` inputs. The client and the server therefore agree on whether a quiz
  is open, even across time zones.
- **Availability.** The quiz list shows one of three messages:
  - "Not available until …" before the Available date.
  - "Closed" after the Until date.
  - "Available" in between.

  The server enforces the same rules when a student submits.
- **Points** are always the sum of the question points, so they cannot drift out of step.
- **Rich text** uses Tiptap for the description and question text. Rendering goes back through
  the editor schema, so stored HTML cannot inject scripts.
- **Attempts.** A student gets one attempt by default, or *How Many Attempts* when
  Multiple Attempts is on. Students only ever see their last attempt.

## 5. API summary

| Method and path | Who | Purpose |
|---|---|---|
| `GET /api/courses/:cid/quizzes` | all | Faculty get every quiz; students get published quizzes only |
| `POST /api/courses/:cid/quizzes` | faculty | Create a quiz with default settings |
| `GET /api/quizzes/:qid` | all | Read one quiz (students get no answer key) |
| `PUT /api/quizzes/:qid` | faculty | Save details and questions, or publish/unpublish |
| `DELETE /api/quizzes/:qid` | faculty | Delete the quiz and its attempts |
| `POST /api/quizzes/:qid/preview` | faculty | Grade answers without storing them |
| `POST /api/quizzes/:qid/access` | signed in | Check an access code |
| `POST /api/quizzes/:qid/attempts` | signed in | Submit an attempt (checks dates, code, and attempt limit) |
| `GET /api/quizzes/:qid/attempts/current` | signed in | My attempts used and my last attempt |
| `GET /api/courses/:cid/quizzes/attempts/current` | signed in | My last score on each quiz in a course |

## 6. User guide

### Demo accounts

| Role | Username | Password |
|---|---|---|
| Faculty | `nick_fury` | `fury123` |
| Student | `iron_man` | `stark123` |

Both are in course RS101. You can also sign up and pick a role.

### Getting started

1. Open the site and choose **Sign up**. Pick **Student** or **Faculty**.
2. Faculty can add a course on the **Dashboard** and are enrolled in it automatically.
3. Students click **Enrollments** to see every course, then **Enroll**. The Dashboard then
   shows only their courses.

### Faculty

1. In a course, open **Quizzes** and click **+ Quiz**. The editor opens on the **Details** tab.
2. Set the title, instructions, type, group, options, access code, and dates.
3. Open the **Questions** tab and click **+ New Question**. Then click **Edit** on the question:
   - Choose Multiple Choice, True/False, or Fill in the Blank.
   - Enter the points and the question text.
   - Mark the correct answer(s), then click **Update Question**.
4. Finish with one of these:
   - **Save** keeps the quiz unpublished and opens its details.
   - **Save & Publish** publishes it and returns to the list.
   - **Cancel** discards the changes.
5. Manage quizzes from the list:
   - Click 🚫 or ✅ to publish or unpublish.
   - The ⋮ menu has Edit, Delete, Publish, and Sort (by name, due date, or available date).
6. On a quiz's details, **Preview** lets you take it as a student would. You see your score and
   which questions you got wrong; nothing is saved. **Keep Editing This Quiz** goes back to the
   questions.

### Students

1. Open **Quizzes** in an enrolled course. Each quiz shows its availability, due date, points,
   number of questions, and your last score.
2. Open a quiz and click **Start the Quiz** (enter the access code if asked).
3. Answer the questions and click **Submit Quiz**. If there is a time limit, the quiz is
   submitted automatically when time runs out.
4. The quiz page then shows the date, your score, and each answer marked ✓ (green) or ✗ (red).
   Your answers cannot be changed. You can retake the quiz only if more attempts are allowed.

## 7. AI assistance

Claude Code (Anthropic) helped write parts of this project, including the quiz screens, the
quiz and attempt API, and this document. All code was reviewed and tested by hand: every
endpoint, both roles, preview, the attempt limit, access codes, and closed quizzes.
