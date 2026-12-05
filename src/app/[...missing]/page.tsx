import { notFound, redirect } from "next/navigation";

type MissingProps = { params: Promise<{ missing: string[] }> };

// The site is one page. Any page address it doesn't have goes there, rather than to a separate "not found" page.
// Files (a browser's /favicon.ico, an old PDF) and API calls still get a plain 404: programs ask for those, not
// people, and sending them the home page would render it again for nothing.
export default async function MissingPage({ params }: MissingProps) {
  const { missing } = await params;
  if (missing[0] === "api" || /\.\w+$/.test(missing.at(-1)!)) notFound();
  redirect("/");
}
