import Link from "next/link";

export default function NotFound() {
  return (
    <section className="system-state">
      <div className="system-state__inner">
        <p>404</p>
        <h1>This page isn’t part of the sprint.</h1>
        <span>The link may be outdated, private, or no longer available.</span>
        <div>
          <Link href="/challenges">Browse challenges</Link>
          <Link href="/">Return home</Link>
        </div>
      </div>
    </section>
  );
}
