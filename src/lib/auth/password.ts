import bcrypt from "bcrypt";

const COST = 12;
const MAX_BYTES = 72;

const isTooLong = (password: string) => Buffer.byteLength(password, "utf8") > MAX_BYTES;

export async function hashPassword(password: string): Promise<string> {
  if (isTooLong(password)) {
    throw new Error(`Password must be at most ${MAX_BYTES} bytes`);
  }
  return bcrypt.hash(password, COST);
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  if (isTooLong(password)) return false;
  return bcrypt.compare(password, hash);
}
