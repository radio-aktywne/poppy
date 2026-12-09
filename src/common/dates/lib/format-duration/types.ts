import type { Duration } from "dayjs/plugin/duration";

export type FormatDurationInput = {
  duration: Duration;
};

export type FormatDurationOutput = {
  formatted: string;
};
