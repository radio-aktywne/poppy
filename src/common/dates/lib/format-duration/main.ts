import type { FormatDurationInput, FormatDurationOutput } from "./types";

export function formatDuration({
  duration,
}: FormatDurationInput): FormatDurationOutput {
  const hours = Math.floor(duration.asHours()).toString().padStart(2, "0");

  return { formatted: `${hours}:${duration.format("mm:ss")}` };
}
