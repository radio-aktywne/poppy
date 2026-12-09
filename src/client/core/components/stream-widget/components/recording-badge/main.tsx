import { msg } from "@lingui/core/macro";
import { Badge } from "@mantine/core";

import type { RecordingBadgeInput } from "./types";

import { useLocalization } from "../../../../../../isomorphic/localization/hooks/use-localization";

export function RecordingBadge({ recording }: RecordingBadgeInput) {
  const { localization } = useLocalization();

  return recording ? (
    <Badge color="ra-red" size="lg" variant="dot">
      {localization.localize(msg({ message: "Recording" }))}
    </Badge>
  ) : (
    <Badge color="gray" size="lg" variant="dot">
      {localization.localize(msg({ message: "Not recording" }))}
    </Badge>
  );
}
