import { ACCESS_TTL_SECONDS, REFRESH_TTL_SECONDS } from "./tokens";

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

type CookieOptions = {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax";
  path: string;
  maxAge: number;
};

type CookieWriter = {
  set(name: string, value: string, options: CookieOptions): unknown;
  delete(name: string): unknown;
};

const options = (maxAge: number): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge,
});

export function writeSessionCookies(
  store: CookieWriter,
  tokens: { accessToken: string; refreshToken?: string },
) {
  store.set(ACCESS_COOKIE, tokens.accessToken, options(ACCESS_TTL_SECONDS));
  if (tokens.refreshToken) {
    store.set(REFRESH_COOKIE, tokens.refreshToken, options(REFRESH_TTL_SECONDS));
  }
}

export function clearSessionCookies(store: CookieWriter) {
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}
