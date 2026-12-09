import { msg } from "@lingui/core/macro";
import { Suspense, useCallback, useState } from "react";

import type { ReadyFormSubmitInput } from "./components/ready-form";
import type { IdleWidgetInput } from "./types";

import { dayjs } from "../../../../../../common/dates/vars/dayjs";
import { useLocalization } from "../../../../../../isomorphic/localization/hooks/use-localization";
import { useNotifications } from "../../../../../../isomorphic/notifications/hooks/use-notifications";
import { useStream } from "../../../../hooks/use-stream";
import { LoadingPanel } from "../loading-panel";
import { ReadyForm } from "./components/ready-form";

export function IdleWidget({ color }: IdleWidgetInput) {
  const { localization } = useLocalization();
  const { notifications } = useNotifications();

  const [now] = useState(() => dayjs().locale(localization.locale).local());

  const { ready, state } = useStream();

  const handleReady = useCallback(
    async ({ values }: ReadyFormSubmitInput) => {
      const { force, instance, record, start, title } = values;

      if (!instance) {
        notifications.error({ message: msg({ message: "Invalid input" }) });
        return {
          errors: { instance: msg({ message: "Instance is required" }) },
        };
      }

      if (!title) {
        notifications.error({ message: msg({ message: "Invalid input" }) });
        return {
          errors: { title: msg({ message: "Title is required" }) },
        };
      }

      const [instanceEvent, instanceStart, instanceDuration] = instance.split(
        "/",
      ) as [string, string, string];

      const error = await ready({
        force: force,
        instance: {
          duration: instanceDuration,
          event: instanceEvent,
          start: instanceStart,
        },
        record: record,
        start: start,
        title: title,
      });

      if (error) {
        notifications.error({ message: error });
        return;
      }

      notifications.success({ message: msg({ message: "Stream is ready" }) });
      return { values: values };
    },
    [notifications.error, notifications.success, ready],
  );

  const handleError = useCallback(() => {
    notifications.error({ message: msg({ message: "Invalid input" }) });
  }, [notifications.error]);

  if (state.state !== "idle") return <LoadingPanel color={color} />;

  return (
    <Suspense fallback={<LoadingPanel color={color} />}>
      <ReadyForm
        color={color}
        initialValues={{
          force: state.data.force,
          instance: state.data.instance
            ? `${state.data.instance.event}/${state.data.instance.start}/${state.data.instance.duration}`
            : undefined,
          record: state.data.recording,
          start: state.data.start,
          title: state.data.title,
        }}
        now={now}
        onError={handleError}
        onSubmit={handleReady}
      />
    </Suspense>
  );
}
