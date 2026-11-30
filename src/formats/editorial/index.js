import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../../config.js";
import { addMusicPreview } from "../../render.js";
import { exists, pad, readJson, writeJson } from "../../util.js";
import { makeSpeakable, remapWords } from "../../speakable.js";
import { addHolds, generateNarration, speakMode } from "../../voice.js";
import { AUDIENCE, writeCaption } from "../shared.js";
import { buildSfxTrack } from "../../sfx.js";
import { detectBeats } from "../../beats.js";
import { resolveVisuals } from "./assets.js";
import { renderCover } from "./cover.js";
import { TEXTURES, TYPESET_NAMES } from "./design.js";
import { MOTIONS, buildTimeline, renderVideo } from "./motion.js";
import { PLUGINS, pluginLayouts } from "../../motions/index.js";
import { CAPTION_RULES } from "./caption.js";

export const id = "editorial";
export const label = "Kinetic typography";

export const brief = `You write and art-direct short reels for a faceless channel that can cover any subject. The look is editorial kinetic typography mixed with cutout imagery: every spoken phrase appears on screen as a designed "lockup" of words on a solid, premium colour background, like a magazine spread in motion, and most beats also show a cutout (an object, a person, a screenshot), colour swatches or a diagram woven into the type.

${AUDIENCE}

Voice: one knowledgeable person explaining to a friend. Warm, clear, a little witty, never preachy. Short spoken phrases. Each reel teaches or tells ONE clear thing with concrete examples.

## Story (25-40 seconds spoken, 14-24 beats)
Use the curiosity loop that makes people watch to the end:
1. Stakes (beats 1-3): make them care in the first 2 seconds. A surprising claim, a common mistake, or a result they want.
2. Big question (beats 3-5): open a loop they need closed.
3. Headfake (1-2 beats mid-reel): flip what they expect so attention resets.
4. Contrast and proof (the middle): wrong vs right, before vs after, one example after another, with concrete details.
5. Payoff + CTA (last 2-3 beats): close the loop, then ONE ask: the comment keyword with a specific promise ("Comment GUIDE and I'll send you the full checklist."). No tag/share/follow/save lines on top of it. On screen, the keyword is the CTA beat's hero as a comic sticker word ("comment / !GUIDE!"). Split the CTA across 2-3 short beats so the ending keeps moving.
Change what's on screen every 1.5-2 seconds (new image, layout, motion or background) so there's always a reason to keep watching.

## Quality bar
- Hook: one short spoken sentence that is specific. Never a greeting, "today we'll talk about" or a slow setup.
- One main takeaway, stated as a short, repeatable line (under 7 words), repeated at the payoff.
- Specific beats generic: real names, numbers, steps and examples. Cut filler like "it's important to" or "at the end of the day".
- Show, don't tell: every claim gets a visual.
- No dead beats: every line adds new information or a turn.
- Give them something to save (a formula, a checklist, a cheat).
- Flow: read ALL the voiceover lines together as one paragraph. It must sound like one person casually explaining, each line leading into the next, with no line that only makes sense if you see the picture. Write that paragraph first, then cut it into beats.
- Be accurate. Never invent facts, quotes, numbers or sources.

## Beats
A beat is 2-7 spoken words (about 1-2 seconds). All beats' voiceover read in order must flow as natural continuous speech. Write voiceover exactly as it should be spoken: no emoji, no symbols, numbers as words where it reads better.

"speak" is the same line prepared for an Indian-language voice (Hindi words in Devanagari, English words in English letters). Leave it "" when the reel is in English.

"text" is the on-screen lockup for that beat, built ONLY from words of that beat's voiceover, in the same order (you may drop filler words). Split into pieces with " / ". Mark exactly one hero word or short phrase, the emotional or key word:
- ~word~ script hero (flowing italic script; for feeling words: mistake, best, perfect, secret)
- *word* serif hero (bold editorial serif; for concepts: memory, focus, gravity)
- #WORD# condensed hero (tall bold caps; for rules and punchy nouns: RULE, STEP 3, 80%)
- !WORD! comic sticker hero (yellow, tilted, hard shadow; for punchy emphasis: STOP, BOOM, WOW). Use it 1-3 times per reel, not more.
Other pieces are small words. Write them in CAPS for bold small text or lowercase for lighter small text. Prefix ^ to colour a small piece with the accent. [WORD] makes a red label pill (BONUS, NEW, AVOID, STEP 2), and %words% a handwritten note that pins next to the beat's image ("%this part%", "%save this%"). Good lockups: "DON'T MAKE / ~this mistake~", "it's all about / *focus*", "the / #2-MINUTE# / rule". Keep hero words short (under 12 letters) so they can be big. Vary hero styles across beats; never use the same style three beats in a row.

"align" rotates between left, right and center for rhythm.

"motion" is how the words arrive: "rise" (soft blur-in, the default), "mask" (crisp slide-up from behind a line), "typewriter" (letters one by one; for reveals and lists), "slam" (the hero hits huge, skewed, with a shake; for punchlines and headfakes, 1-3 per reel), "stack" (3-5 consecutive beats on the same background with no image build one tilted 3D column of words; great for a fast list). Vary motions through the reel.

## Imagery rules
- Show the subject. A reel about a tool shows the tool; a reel about a place shows the place; a reel about an idea shows simple objects that stand for it.
- People on at most about 30% of beats, never on consecutive beats unless it's one held shot.
- No words behind or over a person: with a person on screen the words sit beside them (layout side) or above them (layout hero).
- Pure typography beats (kind none) are welcome for hooks, rules and punchlines. A type-led beat otherwise may get a supporting object cutout in the bottom-right corner (kind asset, asset_kind item or prop, layout "corner").
- Reels are 25-40 seconds. Never longer.

## What to use when
- Hook: a slam or a giant hero word, a bold object, or a letter fly-through into the next beat.
- The problem / the mistake: zoom on the detail, or a verdict (wrong vs right) with stamps.
- Proof: before/after slider or compare.
- The rule: typography first (ghost words filling in, snap, stack column, or a giant word).
- Steps or an order: scale, or flow for one thing leading to several outcomes.
- A list, options or picks (and the CTA list): the items as photo cards.
- Quiet moments where an image should be the hero: text_style "caption" (a subtitle that builds word by word). 1-3 beats per reel.
- Colour points: swatch board or shades.
Use 2-4 set pieces per reel (flow, cards, slider, verdict, zoom, scale, duo, letter fly-through, giant word, punch crop, stack); the rest is clean typography and cutouts. Never the same set piece on two beats in a row.

## Look and camera (off by default)
"look" is the whole reel: frame "letterbox" (content in a 4:5 window between black bars), cutouts "mono" (every cutout black-and-white so only the accent colour pops; set a beat's visual.exempt "yes" to keep one in colour), ghost "yes" (the rest of a line waits pale grey and flips to ink as it's spoken; best with motion "snap"), chroma "yes" (RGB fringe on fast camera moves), beat_sync "yes" (image entrances land on the music's beats). Default: full, color, no, no, no.
Per beat: motion "snap" (word pops on in a frame); camera "punch" (instant extreme crop onto the detail the line names, 2-4 per reel max) or "rotate" (tilts and pushes in, 1-2 per reel); transition "letter" (the camera flies through a letter of the hero word into the next beat; once per reel, on a hero word with O, D, B, P, R or A); hero_size "giant" (the hero word wider than the frame); ghost "yes". Visual "plinth" "yes" puts the image on an accent-coloured cube with smoke (a big reveal); layout "duo" pairs a close-up with a small full view.

## Type set
Pick "typeset" for the reel's mood: "editorial" (serif + flowing script, magazine), "magazine" (italic serif + heavy grotesk), "poster" (two-ink condensed caps, lyric energy), "street" (marker lettering + tall caps, energetic), "luxe" (Garamond + spaced caps, premium), "modern" (wide Syne + Fraunces, tech and trends). Don't reuse the same set every reel.

## Engagement sticker
"sticker" is a short save prompt that sweeps across the screen mid-reel and then stays in the corner: { "text": "Save this", "beat": N } where N is about 40% in. 2-4 words.

## Colour palette (unique to every reel)
Design a palette for THIS reel: 3-4 colours in "palette", each { name, bg, accent, texture }. texture is "none", "paper", "grid" or "dots"; use textures on some sections, not all. bg is a background colour, accent is the colour of hero words on it (it must stand out clearly). Pick colours that fit the topic and make every reel look different; mix one or two dark backgrounds with one or two light ones. Examples: space = midnight #0E1428 / amber #F2B544, fog #E6E9E4 / navy #1F2A44. Health = sage #DDE6D5 / forest #2C4A3A. Tech = graphite #1C1F24 / lime #C6F432, off white #F2F0EA / cobalt #2B4ACB.
"theme" on each beat is "p1".."p4" or a "#RRGGBB". Keep one theme per section (hook, rule, proof, CTA) and change it at section boundaries. The cover theme is also "p1".."p4".

## Visuals: images in 40-70% of beats
kind:
- none: typography only.
- asset: one cutout (a %note% draws a hand-drawn arrow from the note to the image). asset_kind "item" = a single object, "prop" = a supporting object that illustrates a word (clock, phone, calendar, lightbulb), "model" = a person, only when the topic needs one. A screenshot from the library is an "item" tagged "screenshot".
- swatches: 2-6 colours with names and accurate hex codes. style: "strokes", "pills" or "tiles".
- shades: one base colour as a light-to-dark grid.
- group: 2-4 objects shown together, each with a short label, a hex, asset_tags and an asset_prompt describing only that object, like a product listing.
- compare: exactly 2 things side by side (this vs that), labelled.
- flow: one thing branching into 2-3 outcomes, joined by animated lines. items[0] is the source.

layout ("auto" picks a sensible one): sandwich (the image sits inside the lockup), side (a big image bleeding off one side, words on the other), hero (the image fills the frame, words across the top), float (image below or beside the words), edge (an object slides in from the side), cards (group or compare as tilted photo cards with handwritten labels; use it for lists and the CTA list), closeup (a person from the chest up with a giant word), slider (compare: before/after reveal), verdict (compare: wrong vs right, the first item is the wrong one), zoom (a magnifier on the detail the line names), scale (group, 2-4 items in order with a marker sliding stop to stop), flow.
"focus" frames a person: "full", "lower" or "upper".
Every item or prop is ONE simple, recognisable object on a plain background (the engine removes the background and adds the border). Never a collage or flat lay. Keep the same image on screen across 2-3 consecutive beats while the words change (repeat the same asset_tags and asset_prompt exactly); it holds still instead of re-entering. Never show the same image in more than two separate places in a reel.

asset_tags are 2-5 lowercase tags to find the image in the library (["laptop", "silver"], ["prop", "clock"]). asset_prompt describes it for the image generator if the library lacks it (no celebrities, no logos).
Fill every field of visual; use [] and "" for fields a kind doesn't use, "auto" for layout and "tiles" for style when they don't apply.

## Cover
The cover is a magazine-style poster for the profile grid: kicker (1-2 words), headline (the big accent word), connector (a small script word or ""), subline (2-5 words), tagline (3-5 words), badge (series label or ""), theme, an image (tags + prompt) and 0-4 swatches.

Also write the Instagram caption and 3-5 hashtags (rules below), the comment keyword (e.g. GUIDE), and a music vibe.

${CAPTION_RULES}`;

const color = {
  type: "object",
  additionalProperties: false,
  required: ["name", "hex"],
  properties: { name: { type: "string" }, hex: { type: "string", description: "#RRGGBB" } },
};

export const schema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "angle", "series", "typeset", "look", "palette", "sticker", "cover", "beats", "caption", "hashtags", "comment_keyword", "music_vibe"],
  properties: {
    look: {
      type: "object",
      additionalProperties: false,
      required: ["frame", "cutouts", "ghost", "chroma", "beat_sync"],
      properties: {
        frame: { type: "string", enum: ["full", "letterbox"] },
        cutouts: { type: "string", enum: ["color", "mono"] },
        ghost: { type: "string", enum: ["no", "yes"] },
        chroma: { type: "string", enum: ["no", "yes"] },
        beat_sync: { type: "string", enum: ["no", "yes"] },
      },
    },
    typeset: { type: "string", enum: TYPESET_NAMES },
    sticker: {
      type: "object",
      optional: true,
      additionalProperties: false,
      required: ["text", "beat"],
      properties: { text: { type: "string" }, beat: { type: "integer" } },
    },
    palette: {
      type: "array",
      description: "3-4 colours",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "bg", "accent", "texture"],
        properties: {
          texture: { type: "string", enum: TEXTURES },
          name: { type: "string" },
          bg: { type: "string", description: "#RRGGBB background" },
          accent: { type: "string", description: "#RRGGBB hero-word colour on that background" },
        },
      },
    },
    title: { type: "string" },
    angle: { type: "string", description: "Why this reel gets saved and shared" },
    series: { type: "string", description: "Series name and part, or empty", optionalText: true },
    cover: {
      type: "object",
      additionalProperties: false,
      required: ["kicker", "headline", "connector", "subline", "tagline", "badge", "theme", "model_tags", "model_prompt", "swatches"],
      properties: {
        kicker: { type: "string", optionalText: true },
        headline: { type: "string" },
        connector: { type: "string", optionalText: true },
        subline: { type: "string", optionalText: true },
        tagline: { type: "string", optionalText: true },
        badge: { type: "string", optionalText: true },
        theme: { type: "string", description: "p1..p4 from this reel's palette" },
        model_tags: { type: "array", items: { type: "string" } },
        model_prompt: { type: "string", optionalText: true },
        swatches: { type: "array", items: color },
      },
    },
    beats: {
      type: "array",
      minItems: 3,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["voiceover", "speak", "text", "align", "motion", "theme", "visual", "camera", "transition", "hero_size", "ghost", "text_style"],
        properties: {
          voiceover: { type: "string" },
          speak: {
            type: "string",
            optionalText: true,
            description: "Same line for the voice: Hindi words in Devanagari, English words in English",
          },
          text: { type: "string" },
          align: { type: "string", enum: ["left", "right", "center"] },
          motion: { type: "string", enum: MOTIONS },
          camera: { type: "string", enum: ["none", "punch", "rotate"], description: "punch = instant extreme crop onto a detail; rotate = tilt-and-push out of the beat" },
          transition: { type: "string", enum: ["cut", "letter"], description: "letter = fly through a letter of the hero word into the next beat" },
          hero_size: { type: "string", enum: ["normal", "giant"], description: "giant = hero word wider than the frame, pinned to the top, behind the cutout" },
          ghost: { type: "string", enum: ["no", "yes"], description: "yes = this beat's upcoming words wait pale and fill in as spoken" },
          text_style: { type: "string", enum: ["lockup", "caption"], description: "caption = a quiet subtitle line that builds word by word instead of a big lockup" },
          theme: { type: "string", description: "p1..p4 from this reel's palette, or #RRGGBB" },
          visual: {
            type: "object",
            additionalProperties: false,
            required: ["kind", "layout", "style", "asset_kind", "focus", "asset_tags", "asset_prompt", "colors", "items", "exempt", "plinth", "callouts"],
            properties: {
              kind: { type: "string", enum: ["none", "swatches", "shades", "asset", "group", "compare", "flow"] },
              layout: { type: "string", enum: ["auto", "sandwich", "side", "hero", "float", "edge", "cards", "closeup", "slider", "verdict", "zoom", "scale", "duo", "mosaic", "corner", "dm", ...pluginLayouts()] },
              callouts: { type: "array", items: { type: "string" }, description: "layout callouts only: 2-3 labels (1-2 words) naming parts of the product, e.g. \"chunky sole\", \"plain upper\"; [] otherwise" },
              exempt: { type: "string", enum: ["no", "yes"], description: "yes = this image stays in colour when the reel's cutouts are black-and-white" },
              plinth: { type: "string", enum: ["no", "yes"], description: "yes = the cutout stands on an accent-coloured plinth with smoke" },
              style: { type: "string", enum: ["tiles", "strokes", "pills", "mono"] },
              asset_kind: { type: "string", enum: ["model", "item", "prop"] },
              focus: { type: "string", enum: ["full", "lower", "upper"] },
              asset_tags: { type: "array", items: { type: "string" } },
              asset_prompt: { type: "string", optionalText: true },
              colors: { type: "array", items: color },
              items: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["label", "hex", "asset_tags", "asset_prompt"],
                  properties: {
                    label: { type: "string" },
                    hex: { type: "string", optionalText: true },
                    asset_tags: { type: "array", items: { type: "string" } },
                    asset_prompt: { type: "string", optionalText: true },
                  },
                },
              },
            },
          },
        },
      },
    },
    caption: { type: "string" },
    hashtags: { type: "array", items: { type: "string" } },
    comment_keyword: { type: "string" },
    music_vibe: { type: "string", optionalText: true },
  },
};

export const task = ({ topic, notes }) =>
  [`Create a kinetic typography reel about: ${topic}`, notes && `Notes from the creator: ${notes}`]
    .filter(Boolean)
    .join("\n\n");

export async function prepare(dir, script, log, { cover = true, final = false } = {}) {
  const aspect = script.aspect === "16:9" ? "16:9" : "9:16";
  const beats = script.beats;

  const mode = speakMode();
  if (script.speakMode !== mode) beats.forEach((b) => (b.speak = ""));
  if (beats.some((b) => !b.speak)) {
    log("Voice: preparing natural Hindi pronunciation");
    try {
      const speak = await makeSpeakable(beats.map((b) => b.voiceover), mode);
      beats.forEach((b, i) => (b.speak ||= speak[i]));
      script.speakMode = mode;
      await writeJson(path.join(dir, "script.json"), script);
    } catch (err) {
      log(`  couldn't prepare it (${err.message}); using the Roman text`);
    }
  }
  const spokenRaw = await generateNarration(dir, beats.map((b) => b.speak || b.voiceover), log, script.voice ?? {}, { final });
  const spoken = remapWords(spokenRaw, beats.map((b) => b.voiceover));
  const holds = beats.map((b) => b.hold ?? (/[.?!।]\s*$/.test(b.speak || b.voiceover) ? Math.min(autoHold(b.visual), 0.25) : 0));
  const narration = await addHolds(spoken, holds, path.join(dir, "audio", "narration-held.mp3"));

  const picksFile = path.join(dir, "asset-picks.json");
  const picks = await readJson(picksFile, {});
  const { visuals, resolve } = await resolveVisuals({ beats, picks, log });
  await writeJson(picksFile, picks);

  if (cover) {
    log("Cover");
    const coverModel = script.cover.model_tags?.length
      ? (await resolve({ tags: script.cover.model_tags, prompt: script.cover.model_prompt, kind: "model", reuse: true }))?.img
      : null;
    await writeJson(picksFile, picks);
    await fs.writeFile(path.join(dir, "cover.png"), await renderCover(script.cover, { modelImg: coverModel, palette: script.palette ?? [] }));
  }

  const m = script.music ?? {};
  const musicPath = m.file ? path.join(config.musicDir, path.basename(m.file)) : null;
  const music = musicPath && (await exists(musicPath)) && m.mode !== "off" ? musicPath : null;
  if (m.file && !music && m.mode !== "off") log(`Music file "${m.file}" not found in assets/music`);
  const look = script.look ?? {};
  let musicBeats = [];
  if (look.beat_sync === "yes" && music) {
    musicBeats = await detectBeats(music, m.start ?? 0, narration.duration + 2).catch(() => []);
    log(`Beat sync: ${musicBeats.length} beats in the music`);
  }

  const tl = buildTimeline({
    beats,
    narration,
    visuals,
    aspect,
    palette: script.palette ?? [],
    typeset: script.typeset ?? "editorial",
    sticker: script.sticker?.text ? script.sticker : null,
    look,
    musicBeats,
    keyword: script.comment_keyword ?? "",
  });
  let sfxFile = null;
  if (script.sfx !== false && script.sfx !== "off") {
    const density = script.sfx === "punchy" ? "punchy" : "subtle";
    const sfx = await buildSfxTrack(tl, path.join(dir, "audio", "sfx.wav"), density, { rules: script.sfxRules ?? [], keyword: script.comment_keyword });
    sfxFile = sfx.file;
    log(`Sound effects: ${sfx.count}`);
  }
  return { tl, narration, visuals, music, musicStart: m.start ?? 0, musicMode: m.mode ?? "preview", sfxFile };
}

export async function build(dir, script, log, { final = false } = {}) {
  const { tl, narration, visuals, music, musicStart, musicMode, sfxFile } = await prepare(dir, script, log, { final });
  const bake = music && musicMode === "final";
  await renderVideo(tl, {
    narrationFile: narration.file,
    musicFile: bake ? music : null,
    musicStart,
    sfxFile,
    out: path.join(dir, "rough-cut.mp4"),
    log,
    cacheDir: path.join(dir, "render-cache"),
  });
  const previewFile = path.join(dir, "preview-with-music.mp4");
  if (music && !bake) {
    log(`Preview with music: ${path.basename(music)} from ${musicStart}s`);
    await addMusicPreview(path.join(dir, "rough-cut.mp4"), music, musicStart, tl.total, previewFile);
  } else {
    await fs.rm(previewFile, { force: true });
  }
  await fs.copyFile(narration.file, path.join(dir, "voiceover.mp3"));

  await writeJson(path.join(dir, "timeline.json"), {
    total: tl.total,
    scenes: tl.timeline.map((b) => ({ scene: b.index + 1, start: +b.t0.toFixed(2), duration: +(b.t1 - b.t0).toFixed(2), source: visuals[b.index].kind })),
  });
}

function autoHold(v = {}) {
  if (PLUGINS[v.layout]) return PLUGINS[v.layout].hold ?? 0.4;
  if (v.layout === "mosaic") return 0.8;
  if (v.kind === "flow" || v.layout === "scale") return 0.6;
  if (["slider", "verdict"].includes(v.layout)) return 0.5;
  if (v.layout === "zoom") return 0.4;
  if (v.layout === "cards") return 0.55;
  if (["group", "compare"].includes(v.kind)) return 0.4;
  if (["swatches", "shades"].includes(v.kind)) return 0.3;
  if (["hero", "closeup"].includes(v.layout)) return 0.3;
  return 0;
}

export async function writeDocs(dir, script) {
  await writeCaption(dir, script);
  const md = [
    `# ${script.title}`,
    "",
    `**Angle:** ${script.angle}  `,
    script.series ? `**Series:** ${script.series}  ` : "",
    `**Comment keyword:** ${script.comment_keyword}  `,
    `**Music:** ${script.music_vibe}`,
    "",
    "## Voiceover",
    "",
    script.beats.map((b) => b.voiceover).join(" "),
    "",
    "## Beats",
    "",
    ...script.beats.map((b, i) => `${pad(i + 1)}. \`${b.text}\` · ${b.theme}${b.visual.kind !== "none" ? ` · ${b.visual.kind}` : ""}`),
    "",
  ].join("\n");
  await fs.writeFile(path.join(dir, "script.md"), md);
}
