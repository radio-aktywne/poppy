import { msg } from "@lingui/core/macro";
import { Badge, Stack, Text } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import type { InstancesModelsShow } from "../../../../../../common/apis/beaver/types";
import type { BusyStatusInput } from "./types";

import { formatRange } from "../../../../../../common/dates/lib/format-range";
import { dayjs } from "../../../../../../common/dates/vars/dayjs";
import { useLocalization } from "../../../../../../isomorphic/localization/hooks/use-localization";
import { orpcClientSideQueryClient } from "../../../../../orpc/vars/clients";

export function BusyStatus({ event, start }: BusyStatusInput) {
  const { localization } = useLocalization();

  const instancesGetInput = useMemo(
    () => ({
      eventId: event,
      include: { event: { include: { show: true } } },
      start: start,
    }),
    [event, start],
  );

  const instancesGetQuery = useQuery(
    orpcClientSideQueryClient.core.instances.get.queryOptions({
      gcTime: 0,
      input: instancesGetInput,
    }),
  );

  const instance = instancesGetQuery.data;
  const show = instance?.event?.show as InstancesModelsShow | null | undefined;

  const range = useMemo(() => {
    if (!instance?.event) return undefined;

    const instanceStart = dayjs
      .tz(instance.start, instance.event.timezone)
      .locale(localization.locale)
      .local();

    const instanceEnd = instanceStart.add(dayjs.duration(instance.duration));

    const { formatted } = formatRange({
      end: instanceEnd,
      start: instanceStart,
    });

    return formatted;
  }, [instance, localization.locale]);

  return (
    <Stack align="center" gap="xs">
      <Badge color="ra-red" size="lg" variant="dot">
        {localization.localize(msg({ message: "Busy" }))}
      </Badge>
      {range && (
        <Stack align="center" gap={0}>
          <Text fw="bold" ta="center">
            {show
              ? show.title
              : localization.localize(msg({ message: "No show" }))}
          </Text>
          <Text size="sm">{range}</Text>
        </Stack>
      )}
    </Stack>
  );
}
