import Link from "next/link";

export default function NotFound() {
  return <main id="main-content" className="not-found">
    <h1>This page isn&apos;t here.</h1>
    <p>It may have moved when the site changed.</p>
    <p><Link href="/">← Back to the home page</Link></p>
  </main>;
}
