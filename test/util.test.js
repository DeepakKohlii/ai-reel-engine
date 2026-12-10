import { test } from "node:test";
import assert from "node:assert/strict";
import { slugify, pad } from "../src/util.js";
import { parseJsonReply } from "../src/claude.js";

test("slugify makes a safe folder name", () => {
  assert.match(slugify("Why Planes Don't Fly Straight!"), /^why-planes-don-t-fly-straight-[a-z0-9]+$/);
  assert.match(slugify("!!!"), /^reel-/);
});

test("pad adds a leading zero", () => {
  assert.equal(pad(3), "03");
  assert.equal(pad(12), "12");
});

test("parseJsonReply reads fenced and bare JSON", () => {
  assert.deepEqual(parseJsonReply('Here:\n```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(parseJsonReply('sure {"b":[2]} done'), { b: [2] });
  assert.throws(() => parseJsonReply("no json"), /Couldn't find JSON/);
});
