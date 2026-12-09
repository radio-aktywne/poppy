import { msg } from "@lingui/core/macro";
import {
  ColorSwatch,
  getThemeColor,
  Group,
  Progress,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from "@mantine/core";
import { useSuspenseQuery } from "@tanstack/react-query";
import { clamp } from "es-toolkit/math";
import { useMemo } from "react";

import type { LivePreviewInput } from "./types";

import { formatDuration } from "../../../../../../../../common/dates/lib/format-duration";
import { formatRange } from "../../../../../../../../common/dates/lib/format-range";
import { dayjs } from "../../../../../../../../common/dates/vars/dayjs";
import { useLocalization } from "../../../../../../../../isomorphic/localization/hooks/use-localization";
import { useNow } from "../../../../../../../generic/hooks/use-now";
import { orpcClientSideQueryClient } from "../../../../../../../orpc/vars/clients";

export function LivePreview({ data }: LivePreviewInput) {
  const { localization } = useLocalization();
  const { timestamp } = useNow();
  const theme = useMantineTheme();

  const eventsGetInput = useMemo(
    () => ({ id: data.instance.event, include: { show: true } }),
    [data.instance.event],
  );

  const eventsGetQuery = useSuspenseQuery(
    orpcClientSideQueryClient.core.events.get.queryOptions({
      input: eventsGetInput,
    }),
  );

  const event = eventsGetQuery.data;

  const start = dayjs
    .tz(data.instance.start, event.timezone)
    .locale(localization.locale)
    .local();

  const end = start.add(dayjs.duration(data.instance.duration));

  const { formatted: range } = formatRange({ end: end, start: start });
  const edgeFormat = end.isSame(start, "day") ? "LT" : "dd l, LT";

  const parsedNow = dayjs.unix(timestamp);
  const parsedStart = dayjs.unix(data.timestamp);
  const elapsed = dayjs.duration(parsedNow.diff(parsedStart));
  const remaining = dayjs.duration(Math.abs(end.diff(parsedNow)));
  const overtime = !parsedNow.isBefore(end);
  const progress = (100 * parsedNow.diff(start)) / end.diff(start);

  return (
    <Stack gap="xl" my="auto" p="xl">
      <Group gap="sm">
        <ColorSwatch color={getThemeColor("ra-red", theme)} radius="50%" />
        <Text variant="meta">
          {localization.localize(msg({ message: `On air · ${range}` }))}
        </Text>
      </Group>
      <Title order={2} size="h1">
        {data.title}
      </Title>
      <Stack gap="xs">
        <Group align="flex-end" justify="space-between">
          <Stack gap="xs">
            <Text variant="meta">
              {localization.localize(msg({ message: "Time on air" }))}
            </Text>
            <Text ff="monospace" fw="bold" fz="h3">
              {formatDuration({ duration: elapsed }).formatted}
            </Text>
          </Stack>
          <Stack
            align="flex-end"
            c={overtime ? theme.other.colors.error : undefined}
            gap="xs"
          >
            <Text variant="meta">
              {overtime
                ? localization.localize(msg({ message: "Overtime" }))
                : localization.localize(msg({ message: "Time left" }))}
            </Text>
            <Text ff="monospace" fw="bold" fz="h3">
              {formatDuration({ duration: remaining }).formatted}
            </Text>
          </Stack>
        </Group>
        <Progress color="ra-red" value={clamp(progress, 0, 100)} />
        <Group justify="space-between">
          <Text size="sm">{start.format(edgeFormat)}</Text>
          <Text size="sm">{end.format(edgeFormat)}</Text>
        </Group>
      </Stack>
    </Stack>
  );
}
