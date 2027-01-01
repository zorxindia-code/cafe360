import "server-only";
import { randomBytes, scrypt as scryptCb } from "node:crypto";
// Same scrypt format as the studio's passwords, so the studio's constant-time check is reused.
export { verifyPassword } from "@/lib/journal/password";

/** A temporary password set by the Super Admin; the employee must replace it at first sign-in. */
export const TEMP_MIN = 8;
/** A password the user chooses. */
export const NEW_MIN = 10;

const N = 32768, R = 8, P = 1, KEYLEN = 64;
export function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return new Promise((resolve, reject) =>
    scryptCb(password.normalize("NFKC"), salt, KEYLEN, { N, r: R, p: P, maxmem: 128 * N * R * 2 + 1024 * 1024 }, (err, key) =>
      err ? reject(err) : resolve(["scrypt", N, R, P, salt.toString("base64url"), key.toString("base64url")].join("."))));
}
