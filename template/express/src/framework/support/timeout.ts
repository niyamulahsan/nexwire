// ./src/framework/support/timeout.ts

export type TimeoutError = Error & {
  code: "TIMEOUT";
  status: number;
  expose: boolean;
};

export function createTimeoutError(message = "Request timed out"): TimeoutError {
  const error = new Error(message) as TimeoutError;
  error.name = "TimeoutError";
  error.code = "TIMEOUT";
  error.status = 408;
  error.expose = true;
  return error;
}

export async function withTimeout<T>(promise: Promise<T>, ms: number, message = "Operation timed out"): Promise<T> {
  if (!Number.isFinite(ms) || ms <= 0) return promise;

  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(createTimeoutError(message)), ms);
        (timer as any).unref?.();
      })
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
