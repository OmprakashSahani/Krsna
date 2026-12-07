// What "Listen" reads: the same function picks the blocks when the audio is generated
// (tools/narration) and when it plays, so the paragraph being read can be highlighted.
// Side columns, figures, buttons and anything marked data-narration-skip are left out.

const BLOCKS = "h3, h4, p, li, dl > div";
const SKIP = "aside, figure, nav, button, [hidden], [aria-hidden='true'], [data-narration-skip]";

export type NarrationBlock = { element: Element; text: string };

function clean(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

// Only what lies between the block and the root counts: the panel around the root is itself an <aside>.
function within(element: Element, root: Element, selector: string) {
  for (let node: Element | null = element; node && node !== root; node = node.parentElement) if (node.matches(selector)) return true;
  return false;
}

export function narrationBlocks(root: Element): NarrationBlock[] {
  const blocks: NarrationBlock[] = [];
  for (const element of root.querySelectorAll(BLOCKS)) {
    if (within(element, root, SKIP)) continue;
    // A paragraph inside a list item is read with its item.
    if (element.parentElement && within(element.parentElement, root, BLOCKS)) continue;
    const text = element.matches("dl > div")
      ? [...element.children].map(child => clean(child.textContent ?? "")).filter(Boolean).join(": ")
      : clean(element.textContent ?? "");
    if (text) blocks.push({ element, text });
  }
  return blocks;
}

// FNV-1a over the text: tells whether the recorded audio still matches the page.
export function narrationHash(texts: string[]) {
  let hash = 0x811c9dc5;
  for (const char of texts.join("\n")) {
    hash ^= char.codePointAt(0)!;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}
