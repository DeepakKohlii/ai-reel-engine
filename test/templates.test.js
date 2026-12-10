import { test } from "node:test";
import assert from "node:assert/strict";
import { TEMPLATES, getTemplate, withTemplate } from "../src/templates.js";

test("template ids are unique and complete", () => {
  const ids = TEMPLATES.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const t of TEMPLATES) for (const k of ["id", "name", "desc", "topic", "guide"]) assert.ok(t[k], `${t.id} needs ${k}`);
});

test("unknown template falls back to the first one", () => {
  assert.equal(getTemplate("nope").id, TEMPLATES[0].id);
  assert.equal(getTemplate(undefined).id, TEMPLATES[0].id);
});

test("withTemplate keeps the system prompt and adds the guide", () => {
  const out = withTemplate("BASE", "story");
  assert.ok(out.startsWith("BASE"));
  assert.match(out, /Template: Story/);
  assert.ok(out.includes(getTemplate("story").guide));
});
