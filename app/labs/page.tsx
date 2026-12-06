import Link from "next/link";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function Labs() {
  return (
    <div id="wd-labs">
      <h1>Labs</h1>
      {/* TODO: Matthieu Schiermeier*/}
      <h2 id="wd-name">Matthieu Schiermeier</h2>
      <p id="wd-section">Section: 09</p>
      <ul>
        <li>
          <Link href="/labs/lab1" id="wd-lab1-link">Lab 1: HTML Examples</Link>
        </li>
        <li>
          <Link href="/labs/lab2" id="wd-lab2-link">Lab 2: CSS Basics</Link>
        </li>
        <li>
          <Link href="/labs/lab3" id="wd-lab3-link">Lab 3: JavaScript Fundamentals</Link>
        </li>
        <li>
          <Link href="/labs/lab4" id="wd-lab4-link">Lab 4: Client State</Link>
        </li>
        <li>
          <Link href="/labs/lab5" id="wd-lab5-link">Lab 5: RESTful Web APIs</Link>
        </li>
        <li>
          <Link href="/labs/lab6" id="wd-lab6-link">Lab 6: MongoDB</Link>
        </li>
        <li>
          <Link href="/" id="wd-kambaz-link">Kambaz</Link>
        </li>
      </ul>
      {/* TODO: schiermeierm */}
      <a
        href="https://github.com/schiermeierm/webdev-client"
        id="wd-github"
        target="_blank"
        rel="noreferrer"
      >
        GitHub repository
      </a>
      <ul className="mt-2">
        <li>
          <a
            href="https://github.com/schiermeierm/webdev-server"
            id="wd-server-github"
            target="_blank"
            rel="noreferrer"
          >
            Node server GitHub repository
          </a>
        </li>
        <li>
          <a href={HTTP_SERVER} id="wd-server-root" target="_blank" rel="noreferrer">
            Node server (deployed): {HTTP_SERVER}
          </a>
        </li>
      </ul>
    </div>
  );
}
