/**
 * Yield control back to the browser main thread so pending user inputs
 * (taps, clicks, scrolls) and paint frames stay under the 50ms INP budget.
 * Uses scheduler.yield() where supported, with a setTimeout(0) fallback for Safari.
 */
export function yieldToMain() {
  if (
    typeof window !== 'undefined' &&
    'scheduler' in window &&
    window.scheduler &&
    typeof window.scheduler.yield === 'function'
  ) {
    return window.scheduler.yield();
  }
  return new Promise((resolve) => setTimeout(resolve, 0));
}
