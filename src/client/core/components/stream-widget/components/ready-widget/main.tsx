import { msg } from "@lingui/core/macro";
import { Button, Group } from "@mantine/core";
import { Panel } from "@radio-aktywne/ui";
import { useCallback } from "react";

import type { ReadyWidgetInput } from "./types";

import { useLocalization } from "../../../../../../isomorphic/localization/hooks/use-localization";
import { useNotifications } from "../../../../../../isomorphic/notifications/hooks/use-notifications";
import { useStream } from "../../../../hooks/use-stream";
import { LoadingPanel } from "../loading-panel";
import { RecordingBadge } from "../recording-badge";
import { ReadyPreview } from "./components/ready-preview";

export function ReadyWidget({ color }: ReadyWidgetInput) {
  const { localization } = useLocalization();
  const { notifications } = useNotifications();

  const { start, state, unready } = useStream();

  const handleStart = useCallback(async () => {
    const error = await start({
      onFailure: (error) => notifications.error({ message: error }),
    });

    if (error) notifications.error({ message: error });
    else notifications.success({ message: msg({ message: "Stream started" }) });
  }, [notifications.error, notifications.success, start]);

  const handleUnready = useCallback(async () => {
    const error = await unready();

    if (error) notifications.error({ message: error });
    else
      notifications.success({
        message: msg({ message: "Stream got unready" }),
      });
  }, [unready, notifications.error, notifications.success]);

  if (state.state !== "ready") return <LoadingPanel color={color} />;

  return (
    <Panel
      actions={<RecordingBadge recording={state.data.recording} />}
      color={color}
      footer={
        <Group justify="flex-end">
          <Button onClick={handleUnready} variant="outline">
            {localization.localize(msg({ message: "Unready" }))}
          </Button>
          <Button onClick={handleStart}>
            {localization.localize(
              msg({ context: "action", message: "Start" }),
            )}
          </Button>
        </Group>
      }
      title={localization.localize(msg({ message: "Stream" }))}
    >
      <ReadyPreview data={state.data} />
    </Panel>
  );
}
