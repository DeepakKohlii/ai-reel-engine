import { test } from "node:test";
import assert from "node:assert/strict";
import { checkScript, publicSchema } from "../src/schema-check.js";

const schema = {
  type: "object",
  required: ["title", "mood", "beats", "note"],
  properties: {
    title: { type: "string" },
    mood: { type: "string", enum: ["calm", "loud"] },
    note: { type: "string", optionalText: true },
    beats: { type: "array", minItems: 1, items: { type: "object", required: ["text"], properties: { text: { type: "string" } } } },
  },
};

test("fills defaults for enums and optional text", () => {
  const out = checkScript(schema, { title: "x", beats: [{ text: "hi" }] });
  assert.equal(out.mood, "calm");
  assert.equal(out.note, "");
});

test("replaces an unknown enum value with the first option", () => {
  assert.equal(checkScript(schema, { title: "x", mood: "angry", beats: [{ text: "a" }] }).mood, "calm");
});

test("throws when required data is missing", () => {
  assert.throws(() => checkScript(schema, { beats: [{ text: "a" }] }), /title is missing/);
  assert.throws(() => checkScript(schema, { title: "x", beats: [] }), /at least 1/);
});

test("publicSchema strips engine-only keys", () => {
  const s = JSON.stringify(publicSchema(schema));
  assert.ok(!/optionalText|minItems/.test(s));
});
