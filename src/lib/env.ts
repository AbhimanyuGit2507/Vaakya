const PLACEHOLDER_PREFIXES = ["your_", "replace_", "placeholder", "<", "changeme", "example_"];

/**
 * Returns a trimmed API key string if configured with a real value,
 * treating empty values or .env.example placeholder strings as unset.
 */
export function getOptionalApiKey(name: string): string | undefined {
  const raw = process.env[name]?.trim();
  if (!raw) return undefined;
  const lower = raw.toLowerCase();
  if (
    PLACEHOLDER_PREFIXES.some((p) => lower.startsWith(p)) ||
    lower === "none" ||
    lower === "null"
  ) {
    return undefined;
  }
  return raw;
}
