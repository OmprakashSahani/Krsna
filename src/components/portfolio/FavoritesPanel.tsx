import { AboutFavoritesCarousel } from "@/components/AboutFavoritesCarousel";
import styles from "./panels.module.css";

// The carousel mounts the first time Favorites opens, so the home page doesn't download its images.
export function FavoritesPanel({ active, showPreview }: { active: boolean; showPreview: boolean }) {
  return <><p className={styles.intro}>Books, places, and movies.</p>{showPreview && <AboutFavoritesCarousel key={active ? "open" : "closed"} active={active} />}</>;
}
