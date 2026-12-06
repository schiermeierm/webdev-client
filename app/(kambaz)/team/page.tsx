import Link from "next/link";

const CLIENT_REPO = "https://github.com/schiermeierm/webdev-client";
const SERVER_REPO = "https://github.com/schiermeierm/webdev-server";

// Team and repository information required by the final project deliverables.
export default function Team() {
  const external = "text-blue-600 hover:underline";
  return (
    <div id="wd-team" className="max-w-3xl">
      <h1 className="mb-4 text-3xl font-semibold">Kambaz Quizzes — Team</h1>

      <h2 className="mb-2 text-xl font-semibold">Team members</h2>
      <table className="mb-6 w-full max-w-md border-collapse text-sm">
        <thead>
          <tr className="border-b border-neutral-300 text-left">
            <th className="p-2 font-semibold">Full name</th>
            <th className="p-2 font-semibold">Section</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-neutral-200">
            <td id="wd-team-member-name" className="p-2">
              Matthieu Schiermeier
            </td>
            <td id="wd-team-member-section" className="p-2">
              CS5610 Section 09
            </td>
          </tr>
        </tbody>
      </table>

      <h2 className="mb-2 text-xl font-semibold">Repositories</h2>
      <ul className="mb-6 list-disc space-y-1 ps-6 text-sm">
        <li>
          <a id="wd-team-client-repo" href={CLIENT_REPO} target="_blank" rel="noreferrer" className={external}>
            Front end GitHub repository: {CLIENT_REPO}
          </a>
        </li>
        <li>
          <a id="wd-team-server-repo" href={SERVER_REPO} target="_blank" rel="noreferrer" className={external}>
            Server GitHub repository: {SERVER_REPO}
          </a>
        </li>
      </ul>

      <Link href="/" className="text-sm text-blue-600 hover:underline">
        ← Back to the landing page
      </Link>
    </div>
  );
}
