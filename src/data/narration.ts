import recordings from "./narration.json";
import type { ProjectSlug } from "./project-details";
import type { PostSlug } from "./writing";

// The long reads that can be listened to. Their audio is generated from the page's own text by
// tools/narration, with an open-source voice model (Kokoro-82M); narration.json is its output.
export type NarrationId = "about" | `project-${ProjectSlug}` | `post-${PostSlug}`;

export type Recording = {
  src: string;
  // Seconds.
  duration: number;
  // narrationHash of the text the audio was made from.
  hash: string;
  // When each block of text starts, in seconds: drives the highlight that follows the voice.
  starts: number[];
};

export const narrationVoice = "Kokoro · am_michael";

export function recording(id: NarrationId): Recording | undefined {
  return (recordings as Partial<Record<NarrationId, Recording>>)[id];
}
