import fs from "node:fs/promises";
import path from "node:path";

export async function writeCaption(dir, script) {
  const hashtags = (script.hashtags ?? []).map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ");
  await fs.writeFile(path.join(dir, "caption.txt"), `${script.caption}\n\n${hashtags}\n`);
}

export const AUDIENCE = `Audience: curious people who scroll fast and have seen every generic tips reel already. Never insult anyone's body, skin colour, caste, religion or income. Never copy other creators' scripts. Don't make up specific product claims or exact prices.`;
