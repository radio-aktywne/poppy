import { msg } from "@lingui/core/macro";
import {
  ColorSwatch,
  getThemeColor,
  Group,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from "@mantine/core";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import type { ReadyPreviewInput } from "./types";

import { formatRange } from "../../../../../../../../common/dates/lib/format-range";
import { dayjs } from "../../../../../../../../common/dates/vars/dayjs";
import { useLocalization } from "../../../../../../../../isomorphic/localization/hooks/use-localization";
import { orpcClientSideQueryClient } from "../../../../../../../orpc/vars/clients";

export function ReadyPreview({ data }: ReadyPreviewInput) {
  const { localization } = useLocalization();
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

  return (
    <Stack gap="xl" my="auto" p="xl">
      <Group gap="sm">
        <ColorSwatch color={getThemeColor(theme.primaryColor, theme)} />
        <Text variant="meta">
          {localization.localize(msg({ message: `Ready to start · ${range}` }))}
        </Text>
      </Group>
      <Title order={2} size="h1">
        {data.title}
      </Title>
    </Stack>
  );
}
