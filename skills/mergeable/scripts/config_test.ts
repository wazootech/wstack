import { deepStrictEqual, strictEqual, throws } from "node:assert/strict";
import { test } from "node:test";
import { defaults, parseConfig } from "./config.ts";

test("an empty config is the defaults", () => {
  deepStrictEqual(parseConfig({}), defaults());
});

test("fields override the defaults and levels merge per rule", () => {
  const c = parseConfig({
    minApprovals: 1,
    maxChangedLines: null,
    commands: ["bun run ci"],
    levels: { size: "block" },
  });
  strictEqual(c.minApprovals, 1);
  strictEqual(c.maxChangedLines, null);
  deepStrictEqual(c.commands, ["bun run ci"]);
  strictEqual(c.levels.size, "block");
  strictEqual(c.levels.checks, "block");
});

test("mistakes fail loudly instead of loosening the rules", () => {
  throws(() => parseConfig([]), /object/);
  throws(() => parseConfig({ minApproval: 1 }), /unknown key/);
  throws(() => parseConfig({ minApprovals: -1 }), /whole number/);
  throws(() => parseConfig({ commands: "bun test" }), /list of strings/);
  throws(() => parseConfig({ levels: { sizes: "off" } }), /unknown rule/);
  throws(
    () => parseConfig({ levels: { size: "warn" } }),
    /block, caveat or off/,
  );
});

test("defaults are a fresh copy each time", () => {
  const a = defaults();
  a.levels.size = "off";
  strictEqual(defaults().levels.size, "caveat");
});
