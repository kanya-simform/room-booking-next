export function createRateLimiter(maxAttempts: number, windowMs: number) {
  const attempts = new Map<string, { count: number; resetAt: number }>();

  function prune(now: number) {
    for (const [key, entry] of attempts) {
      if (entry.resetAt <= now) attempts.delete(key);
    }
  }

  return {
    consume(key: string, now = Date.now()): boolean {
      if (attempts.size > 1000) prune(now);
      const entry = attempts.get(key);
      if (!entry || entry.resetAt <= now) {
        attempts.set(key, { count: 1, resetAt: now + windowMs });
        return true;
      }
      entry.count += 1;
      return entry.count <= maxAttempts;
    },
    reset(key: string) {
      attempts.delete(key);
    },
  };
}

export const loginLimiter = createRateLimiter(5, 15 * 60 * 1000);

export const accountLimiter = createRateLimiter(20, 15 * 60 * 1000);
