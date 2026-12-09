import { msg } from "@lingui/core/macro";
import { Badge } from "@mantine/core";

import type { FreeStatusInput } from "./types";

import { useLocalization } from "../../../../../../isomorphic/localization/hooks/use-localization";

export function FreeStatus({}: FreeStatusInput) {
  const { localization } = useLocalization();

  return (
    <Badge size="lg" variant="dot">
      {localization.localize(msg({ message: "Free" }))}
    </Badge>
  );
}
