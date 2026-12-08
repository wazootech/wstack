import { deepStrictEqual, throws } from "node:assert/strict";
import { test } from "node:test";
import { parseArgs } from "./args.ts";

test("a short reference or a URL names the pull request", () => {
  const expected = {
    repo: "octo/widgets",
    number: 12,
    trialDir: undefined,
    run: false,
    trust: false,
  };
  deepStrictEqual(parseArgs(["octo/widgets#12"]), expected);
  deepStrictEqual(
    parseArgs(["https://github.com/octo/widgets/pull/12"]),
    expected,
  );
});

test("--trial takes a checkout, and --run and --trust come with it", () => {
  deepStrictEqual(parseArgs(["--trial", ".", "--run", "--trust", "o/r#1"]), {
    repo: "o/r",
    number: 1,
    trialDir: ".",
    run: true,
    trust: true,
  });
});

test("bad arguments fail", () => {
  throws(() => parseArgs([]), /one pull request/);
  throws(() => parseArgs(["o/r"]), /owner\/repo#number/);
  throws(() => parseArgs(["o/r#1", "--trial"]), /local checkout/);
  throws(() => parseArgs(["o/r#1", "--run"]), /needs --trial/);
  throws(() => parseArgs(["o/r#1", "--force"]), /unknown option/);
});
