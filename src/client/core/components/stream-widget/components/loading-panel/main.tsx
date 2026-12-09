import { msg } from "@lingui/core/macro";
import { Panel } from "@radio-aktywne/ui";

import type { LoadingPanelInput } from "./types";

import { LoadingWidget } from "../../../../../../common/core/components/generic/loading-widget";
import { useLocalization } from "../../../../../../isomorphic/localization/hooks/use-localization";

export function LoadingPanel({ color }: LoadingPanelInput) {
  const { localization } = useLocalization();

  return (
    <Panel
      color={color}
      title={localization.localize(msg({ message: "Stream" }))}
    >
      <LoadingWidget color={color} />
    </Panel>
  );
}
