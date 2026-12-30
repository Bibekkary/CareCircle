import { describe, expect, it } from "vitest";
import { generateJoinCode, normalizeJoinCode } from "@/lib/join-code";
import { JOIN_CODE_ALPHABET } from "@/lib/validations";

describe("generateJoinCode", () => {
  it("returns a 6-character code from the allowed alphabet", () => {
    const code = generateJoinCode();
    expect(code).toHaveLength(6);
    expect(
      [...code].every((character) => JOIN_CODE_ALPHABET.includes(character)),
    ).toBe(true);
  });

  it("does not include ambiguous characters", () => {
    const codes = Array.from({ length: 200 }, () => generateJoinCode()).join(
      "",
    );
    expect(codes).not.toMatch(/[01IO]/);
  });

  it("uses more than a handful of alphabet characters across many codes", () => {
    const seen = new Set(
      Array.from({ length: 300 }, () => generateJoinCode()).flatMap((code) => [
        ...code,
      ]),
    );
    expect(seen.size).toBeGreaterThan(20);
  });
});

describe("normalizeJoinCode", () => {
  it("trims whitespace and uppercases the code", () => {
    expect(normalizeJoinCode("  ab12cd ")).toBe("AB12CD");
  });
});
