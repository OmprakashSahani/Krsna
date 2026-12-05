import Image from "next/image";
import Link from "next/link";
import styles from "./not-found.module.css";

// An address the site doesn't have: answered with a 404, in the home page's night, with the way back.
export default function NotFound() {
  return <main id="main-content" className={styles.page}>
    <Image className={styles.moon} src="/images/moon/moon-still.png" alt="" width={120} height={120} priority />
    <h1 className={styles.title}>This page isn’t here.</h1>
    <p className={styles.text}>The address may be mistyped, or the page moved when the site changed.</p>
    <Link className={styles.home} href="/">← Back to the home page</Link>
  </main>;
}
