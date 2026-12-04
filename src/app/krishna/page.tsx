import { permanentRedirect } from "next/navigation";

// The Kṛṣṇa verse panel was retired; keep old shared links working.
export default function KrishnaPage() {
  permanentRedirect("/");
}
