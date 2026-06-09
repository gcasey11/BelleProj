// Single-thread, ≥1 req/sec gate. Required by Nominatim usage policy.
//
// Module-level state. In Next.js Route Handlers each lambda instance gets its
// own copy of this gate; that's fine for a single-developer app. For multi-
// instance deployments switch to a distributed limiter.

const MIN_INTERVAL_MS = 1100; // 1.1s buffer above the 1 req/sec ceiling.

let chain: Promise<void> = Promise.resolve();
let lastRunAt = 0;

export function throttled<T>(task: () => Promise<T>): Promise<T> {
  const run = chain.then(async () => {
    const wait = Math.max(0, lastRunAt + MIN_INTERVAL_MS - Date.now());
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastRunAt = Date.now();
  });
  // Keep chain advancing even if the task throws.
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run.then(task);
}
