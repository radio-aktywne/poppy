import { msg } from "@lingui/core/macro";
import { Button, Group, useMantineTheme } from "@mantine/core";
import { Panel } from "@radio-aktywne/ui";
import { useCallback } from "react";

import type { LiveWidgetInput } from "./types";

import { useLocalization } from "../../../../../../isomorphic/localization/hooks/use-localization";
import { useNotifications } from "../../../../../../isomorphic/notifications/hooks/use-notifications";
import { useStream } from "../../../../hooks/use-stream";
import { LoadingPanel } from "../loading-panel";
import { RecordingBadge } from "../recording-badge";
import { LivePreview } from "./components/live-preview";

export function LiveWidget({ color }: LiveWidgetInput) {
  const { localization } = useLocalization();
  const { notifications } = useNotifications();
  const theme = useMantineTheme();

  const { state, stop } = useStream();

  const handleStop = useCallback(async () => {
    const error = await stop();

    if (error) notifications.error({ message: error });
    else notifications.success({ message: msg({ message: "Stream stopped" }) });
  }, [notifications.error, notifications.success, stop]);

  if (state.state !== "live") return <LoadingPanel color={color} />;

  return (
    <Panel
      actions={<RecordingBadge recording={state.data.recording} />}
      color={color}
      footer={
        <Group justify="flex-end">
          <Button color={theme.other.colors.error} onClick={handleStop}>
            {localization.localize(msg({ message: "Stop" }))}
          </Button>
        </Group>
      }
      title={localization.localize(msg({ message: "Stream" }))}
    >
      <LivePreview data={state.data} />
    </Panel>
  );
}
