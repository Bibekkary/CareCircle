import { randomBytes } from "node:crypto";
import { JOIN_CODE_ALPHABET } from "@/lib/validations";

export function generateJoinCode(length = 6): string {
  const alphabet = JOIN_CODE_ALPHABET;
  const bytes = randomBytes(length);
  let code = "";

  for (let index = 0; index < length; index += 1) {
    code += alphabet[bytes[index]! % alphabet.length];
  }

  return code;
}

export function normalizeJoinCode(value: string): string {
  return value.trim().toUpperCase();
}
