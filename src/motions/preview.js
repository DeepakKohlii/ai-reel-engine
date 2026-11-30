import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";
import { resolveVisuals } from "../formats/editorial/assets.js";
import { buildTimeline, renderVideo, stillAt } from "../formats/editorial/motion.js";
import { buildSfxTrack } from "../sfx.js";
import { ffmpeg, readJson, writeJson } from "../util.js";
import { CATALOG, PLUGINS } from "./index.js";

export const previewDir = path.join(config.root, "assets", "motions");
const indexFile = path.join(previewDir, "previews.json");

const V = (kind, layout, extra = {}) => ({ kind, layout, style: "tiles", asset_kind: "item", focus: "full", asset_tags: [], asset_prompt: "", colors: [], items: [], exempt: "no", plinth: "no", callouts: [], ...extra });
const item = (label, ...tags) => ({ label, hex: "", asset_tags: tags, asset_prompt: "" });
const model = (...tags) => V("asset", "side", { asset_kind: "model", asset_tags: ["model", ...tags] });
const NONE = V("none", "auto");
const PICKS = [item("notebook", "notebook", "paper"), item("laptop", "laptop", "silver"), item("phone", "phone", "black"), item("tablet", "tablet", "white")];

const DEMOS = {
  letter_fly: [["Planes never fly straight", "Planes never fly ~STRAIGHT~", NONE, { transition: "letter" }, 2.4], ["Look at the map", "Look at / *the map*", V("asset", "side", { asset_tags: ["globe", "blue"] }), { align: "left" }, 2.2]],
  ghost_words: [["Short, clear, specific", "Short / clear / ~specific~", V("asset", "corner", { asset_tags: ["notebook", "paper"] }), { ghost: "yes" }, 3]],
  giant_word: [["The secret is focus", "The secret / ~FOCUS~", V("asset", "side", { asset_tags: ["lightbulb", "warm"] }), { hero_size: "giant", align: "center" }, 2.8]],
  slam: [["Don't make this mistake", "Don't make / this ~MISTAKE~", NONE, { motion: "slam" }, 2.4]],
  snap: [["Clean, simple, sharp", "Clean / simple / ~sharp~", V("asset", "corner", { asset_tags: ["pencil", "yellow"] }), { motion: "snap" }, 2.4]],
  stack: [["First the idea", "First the ~IDEA~", NONE, { motion: "stack" }, 1.2], ["Then the plan", "Then the ~PLAN~", NONE, { motion: "stack" }, 1.2], ["Then you ship", "Then you ~SHIP~", NONE, { motion: "stack" }, 1.4]],
  caption: [["One small notebook changes everything", "One small ~notebook~", V("asset", "hero", { asset_tags: ["notebook", "paper"] }), { text_style: "caption" }, 3.2]],
  punch: [["Look at the screen", "Look at the ~screen~", V("asset", "side", { asset_tags: ["laptop", "silver"] }), { camera: "punch", align: "left" }, 2.6]],
  rotate_push: [["And that's the biggest mistake", "The biggest ~MISTAKE~", V("asset", "side", { asset_tags: ["clock", "alarm"] }), { camera: "rotate", align: "left" }, 2.6]],
  cards: [["Notebook, laptop, phone, tablet", "Your ~options~", V("group", "cards", { items: PICKS }), {}, 3]],
  flow: [["One idea, three outcomes", "1 idea / ~3 outcomes~", V("flow", "auto", { items: [item("idea", "lightbulb", "warm"), item("app", "phone", "black"), item("book", "book", "red"), item("talk", "microphone", "silver")] }), {}, 3.4]],
  slider: [["Same desk, one change", "Same desk / ~one change~", V("compare", "slider", { items: [item("messy", "desk", "messy"), item("clean", "desk", "clean")] }), {}, 3]],
  verdict: [["Not this, but this", "~Wrong~ vs right", V("compare", "verdict", { items: [item("wrong", "phone", "black"), item("right", "notebook", "paper")] }), {}, 3]],
  zoom: [["Look at the corner", "Look at the ~corner~", V("asset", "zoom", { asset_tags: ["laptop", "silver"] }), { align: "left" }, 3]],
  scale: [["Beginner, then pro, then expert", "The ~order~", V("group", "scale", { items: [item("beginner", "seedling", "green"), item("pro", "plant", "green"), item("expert", "tree", "green")] }), {}, 3]],
  mosaic: [["You don't need all this, just this one", "Just ~this one~", V("asset", "mosaic", { asset_tags: ["notebook", "paper"] }), {}, 3.4]],
  duo: [["The detail and the whole", "The detail / ~the whole~", V("group", "duo", { items: [item("close", "camera", "black"), item("full", "camera", "black")] }), {}, 3]],
  closeup: [["Confidence starts here", "~CONFIDENCE~", V("asset", "closeup", { asset_kind: "model", asset_tags: ["model", "presenter"], style: "mono" }), {}, 2.6]],
  corner: [["The rule is simple, keep it plain", "Keep it ~plain~", V("asset", "corner", { asset_tags: ["notebook", "paper"] }), {}, 3]],
  dm_ending: [["Comment GUIDE", "Comment / ~GUIDE~", V("none", "dm"), {}, 2.6], ["I'll send it to your DMs", "Straight to your ~DM~", V("none", "dm"), {}, 2.4]],
  plinth: [["Here is the hero", "The ~hero~", V("asset", "hero", { asset_tags: ["camera", "black"], plinth: "yes" }), { align: "center" }, 3]],
  callouts: [["Screen, lens, button", "What to ~check~", V("asset", "callouts", { asset_tags: ["phone", "black"], callouts: ["screen", "lens", "button"] }), {}, 3.4]],
  deck: [["Notebook, laptop, phone or tablet", "Which ~one~", V("group", "deck", { items: PICKS }), {}, 3.4]],
  pick: [["Out of all of these, just this one", "Just ~this one~", V("group", "pick", { items: PICKS }), {}, 3.4]],
  reveal: [["This is the one", "The ~one~", V("asset", "reveal", { asset_tags: ["notebook", "paper"] }), {}, 2.8]],
};

const PALETTE = [
  { name: "ink", bg: "#15171C", accent: "#E8C872", texture: "none" },
  { name: "bone", bg: "#EFEBE3", accent: "#C2452D", texture: "paper" },
  { name: "sage", bg: "#DDE3D6", accent: "#1F4B3A", texture: "none" },
  { name: "indigo", bg: "#1B2A4A", accent: "#9CC3E6", texture: "grid" },
];

async function codeHash(m) {
  const files = ["../formats/editorial/motion.js", "../formats/editorial/design.js", ...(await fs.readdir(new URL(".", import.meta.url))).filter((f) => f.endsWith(".js")).map((f) => `./${f}`)];
  if (m.learned) files.push(`./learned/${m.id}.js`);
  const h = createHash("sha1");
  for (const f of files.sort()) h.update(await fs.readFile(new URL(f, import.meta.url)).catch(() => ""));
  return h.digest("hex").slice(0, 10);
}

function demoFor(id) {
  if (DEMOS[id]) return DEMOS[id];
  const d = PLUGINS[id]?.demo;
  if (!d) return null;
  const v = d.visual ?? {};
  const visual = V(v.kind ?? "group", id, {
    asset_kind: v.asset_kind ?? "item",
    asset_tags: v.asset_tags ?? [],
    items: (v.items ?? []).map((it) => item(it.label ?? "", ...(it.tags ?? []))),
    callouts: v.callouts ?? [],
  });
  return [[d.voiceover ?? "Ye dekho", d.text ?? "Ye ~dekho~", visual, {}, Math.max(d.seconds ?? 3, PLUGINS[id].minBeat + 0.8)]];
}

export async function listPreviews() {
  const idx = await readJson(indexFile, {});
  return CATALOG.map((m) => ({ id: m.id, file: idx[m.id]?.file ? `/motions/${idx[m.id].file}` : null, at: idx[m.id]?.at ?? null }));
}

export async function renderPreviews(ids = null, log = () => {}) {
  await fs.mkdir(previewDir, { recursive: true });
  const idx = await readJson(indexFile, {});
  const want = CATALOG.filter((m) => (!ids || ids.includes(m.id)) && demoFor(m.id));
  let n = 0;
  for (const [k, m] of want.entries()) {
    const hash = await codeHash(m);
    if (idx[m.id]?.hash === hash && idx[m.id]?.file) continue;
    log(`Motion preview: ${m.name} (${k + 1}/${want.length})`);
    try {
      const file = `${m.id}-${hash}.mp4`;
      await renderDemo(m.id, path.join(previewDir, file), k);
      if (idx[m.id]?.file && idx[m.id].file !== file) await fs.rm(path.join(previewDir, idx[m.id].file), { force: true });
      idx[m.id] = { file, hash, at: Date.now() };
      await writeJson(indexFile, idx);
      n++;
    } catch (err) {
      log(`  ${m.name}: couldn't render (${err.message})`);
    }
  }
  log(n ? `Motion previews: ${n} rendered` : "Motion previews: all up to date");
  return n;
}

async function buildDemo(id, k) {
  const demo = demoFor(id);
  const beats = demo.map(([voiceover, text, visual, extra], i) => ({ voiceover, text, visual: structuredClone(visual), theme: `p${((k + i) % PALETTE.length) + 1}`, align: "center", motion: "rise", camera: "none", transition: "cut", hero_size: "normal", ghost: "no", text_style: "lockup", ...extra }));
  let t = 0.25;
  const lines = demo.map(([voiceover, , , , secs]) => {
    const words = voiceover.split(/\s+/);
    const step = Math.min(0.32, (secs - 0.9) / words.length);
    const line = words.map((w, j) => ({ text: w, start: t + j * step, end: t + j * step + step * 0.9 }));
    t += secs;
    return line;
  });
  const { visuals } = await resolveVisuals({ beats, generate: false });
  return buildTimeline({ beats, narration: { duration: t - 0.2, lines }, visuals, aspect: "9:16", palette: PALETTE, typeset: k % 2 ? "magazine" : "editorial", keyword: "SHOES" });
}

export async function renderDemoStills(id, dir, times) {
  const tl = await buildDemo(id, CATALOG.findIndex((m) => m.id === id));
  await fs.mkdir(dir, { recursive: true });
  for (const t of times) await fs.writeFile(path.join(dir, `${id}-${t.toFixed(2)}.png`), await stillAt(tl, t));
  return tl;
}

async function renderDemo(id, out, k) {
  const tl = await buildDemo(id, k);
  const tmp = `${out}.work`;
  await fs.mkdir(tmp, { recursive: true });
  const silence = path.join(tmp, "silence.wav");
  await ffmpeg(["-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", (tl.total + 0.2).toFixed(2), silence]);
  const sfx = path.join(tmp, "sfx.wav");
  await buildSfxTrack(tl, sfx, "subtle", { keyword: "SHOES" });
  await renderVideo(tl, { narrationFile: silence, sfxFile: sfx, out, log: () => {} });
  await fs.rm(tmp, { recursive: true, force: true });
}
