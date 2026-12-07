import Link from "next/link";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const CLIENT_REPO = "https://github.com/schiermeierm/webdev-client";
const SERVER_REPO = "https://github.com/schiermeierm/webdev-server";

const button =
  "rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm text-neutral-900 no-underline hover:bg-neutral-200";

// Final project landing page: team, section, and repository links.
export default function Landing() {
  const external = "text-blue-600 hover:underline";
  return (
    <div id="wd-landing" className="max-w-3xl">
      <h1 className="mb-1 text-3xl font-semibold">Kambaz Quizzes</h1>
      <p className="mb-6 text-neutral-600">CS5610 Web Development · Fall 2026 · Final Project</p>

      <section aria-labelledby="wd-start-title" className="mb-6">
        <h2 id="wd-start-title" className="mb-2 text-xl font-semibold">
          Get started
        </h2>
        <p className="mb-3 text-sm text-neutral-700">
          Faculty create courses and build quizzes with multiple choice, true/false, and
          fill-in-the-blank questions. Students enroll in courses, take published quizzes, and see
          their scores.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            id="wd-landing-signin"
            href="/account/signin"
            className="rounded bg-red-600 px-4 py-2 text-sm text-white no-underline hover:bg-red-700"
          >
            Sign in
          </Link>
          <Link id="wd-landing-signup" href="/account/signup" className={button}>
            Sign up
          </Link>
          <Link id="wd-landing-dashboard" href="/dashboard" className={button}>
            Dashboard
          </Link>
          <Link id="wd-landing-labs" href="/labs" className={button}>
            Labs
          </Link>
        </div>
      </section>
      <section aria-labelledby="wd-demo-title" className="mb-6">
        <h2 id="wd-demo-title" className="mb-2 text-xl font-semibold">
          Demo accounts
        </h2>
        <p className="mb-2 text-sm text-neutral-700">
          Sign in with these to try both roles, or sign up and pick Student or Faculty. Both are in
          course RS101.
        </p>
        <table id="wd-demo-accounts" className="w-full max-w-md border-collapse text-sm">
          <thead>
            <tr className="border-b border-neutral-300 text-left">
              <th className="p-2 font-semibold">Role</th>
              <th className="p-2 font-semibold">Username</th>
              <th className="p-2 font-semibold">Password</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-neutral-200">
              <td className="p-2">Faculty</td>
              <td className="p-2 font-mono">nick_fury</td>
              <td className="p-2 font-mono">fury123</td>
            </tr>
            <tr className="border-b border-neutral-200">
              <td className="p-2">Student</td>
              <td className="p-2 font-mono">iron_man</td>
              <td className="p-2 font-mono">stark123</td>
            </tr>
          </tbody>
        </table>
      </section>

      <footer
        id="wd-landing-footer"
        className="mt-10 border-t border-neutral-300 pt-4 text-sm text-neutral-700"
      >
        <p className="mb-3">
          <Link id="wd-team-page-link" href="/team" className="font-semibold text-blue-600 hover:underline">
            Team members and repositories
          </Link>
        </p>
        <h2 className="mb-2 text-base font-semibold">Team</h2>
        <ul className="mb-4 list-none p-0">
          <li id="wd-team-member">Matthieu Schiermeier — CS5610 Section 09</li>
        </ul>
        <h2 className="mb-2 text-base font-semibold">Project links</h2>
        <ul className="list-none space-y-1 p-0">
          <li>
            <a id="wd-client-repo" href={CLIENT_REPO} target="_blank" rel="noreferrer" className={external}>
              Front end GitHub repository (webdev-client)
            </a>
          </li>
          <li>
            <a id="wd-server-repo" href={SERVER_REPO} target="_blank" rel="noreferrer" className={external}>
              Server GitHub repository (webdev-server)
            </a>
          </li>
          {HTTP_SERVER && (
            <li>
              <a id="wd-server-url" href={HTTP_SERVER} target="_blank" rel="noreferrer" className={external}>
                Deployed API: {HTTP_SERVER}
              </a>
            </li>
          )}
          <li>
            <a
              id="wd-design-doc"
              href={`${CLIENT_REPO}/blob/project/DESIGN.md`}
              target="_blank"
              rel="noreferrer"
              className={external}
            >
              Design and user guide
            </a>
          </li>
        </ul>
      </footer>
    </div>
  );
}
