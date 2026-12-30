export const GENERIC_ERROR =
  "Something went wrong. Please try again in a moment.";

export function logServerError(context: string, error: unknown) {
  console.error(`[CareCircle] ${context}`, error);
}
