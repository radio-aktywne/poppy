"use client";

import { msg } from "@lingui/core/macro";
import { Stack, Text } from "@mantine/core";
import { Logo, Panel } from "@radio-aktywne/ui";
import { useSuspenseQuery } from "@tanstack/react-query";

import type { StatusWidgetInput } from "./types";

import { dayjs } from "../../../../common/dates/vars/dayjs";
import { useLocalization } from "../../../../isomorphic/localization/hooks/use-localization";
import { useNow } from "../../../generic/hooks/use-now";
import { orpcClientSideQueryClient } from "../../../orpc/vars/clients";
import { BusyStatus } from "./components/busy-status";
import { FreeStatus } from "./components/free-status";

export function StatusWidget({}: StatusWidgetInput) {
  const { localization } = useLocalization();
  const { timestamp } = useNow();

  const streamCheckQuery = useSuspenseQuery(
    orpcClientSideQueryClient.core.stream.check.queryOptions({
      gcTime: 0,
      refetchInterval: 1000,
      staleTime: 1000,
    }),
  );

  const instance = streamCheckQuery.data.instance;

  return (
    <Panel
      color={instance ? "ra-red" : undefined}
      title={localization.localize(msg({ message: "Status" }))}
    >
      <Stack align="center" gap="xl" my="auto" p="md">
        <Logo
          alt={localization.localize(msg({ message: "Logo" }))}
          h="var(--mantine-h1-font-size)"
        />
        <Stack align="center" gap={0}>
          <Text ff="monospace" fw="bold" fz="h2">
            {dayjs
              .unix(timestamp)
              .locale(localization.locale)
              .local()
              .format("LTS")}
          </Text>
          <Text size="sm">
            {dayjs
              .unix(timestamp)
              .locale(localization.locale)
              .local()
              .format("dddd, LL")}
          </Text>
        </Stack>
        {instance ? (
          <BusyStatus event={instance.event} start={instance.start} />
        ) : (
          <FreeStatus />
        )}
      </Stack>
    </Panel>
  );
}
