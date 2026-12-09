import type { Dayjs } from "dayjs";
import type { SetNonNullableDeep, SetRequiredDeep } from "type-fest";

import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { sortBy, uniqBy } from "es-toolkit/array";
import { useMemo, useState } from "react";

import type { InstancesModelsShow } from "../../../../../../../../common/apis/beaver/types";
import type { ReadyFormInitialValues } from "./types";

import { dayjs } from "../../../../../../../../common/dates/vars/dayjs";
import { useLocalization } from "../../../../../../../../isomorphic/localization/hooks/use-localization";
import { orpcClientSideQueryClient } from "../../../../../../../orpc/vars/clients";

export function useAvailable() {
  const streamCheckQuery = useSuspenseQuery(
    orpcClientSideQueryClient.core.stream.check.queryOptions({
      gcTime: 0,
      refetchInterval: 1000,
      staleTime: 1000,
    }),
  );

  return streamCheckQuery.data.instance === null;
}

export function useInstances(now: Dayjs) {
  const { localization } = useLocalization();

  const instancesListInput = {
    end: now.add(1, "hour").utc().format("YYYY-MM-DDTHH:mm:ss[Z]"),
    include: { event: { include: { show: true } } },
    start: now.subtract(1, "hour").utc().format("YYYY-MM-DDTHH:mm:ss[Z]"),
    where: { event: { is: { type: "live" as const } } },
  };

  const instancesListQuery = useSuspenseQuery(
    orpcClientSideQueryClient.core.instances.list.queryOptions({
      input: instancesListInput,
    }),
  );

  const unsorted = instancesListQuery.data.instances as SetRequiredDeep<
    SetNonNullableDeep<typeof instancesListQuery.data.instances, "0.event">,
    "0.event.show"
  >;

  const sorted = useMemo(
    () =>
      sortBy(unsorted, [
        (instance) =>
          Math.abs(
            dayjs
              .tz(instance.start, instance.event.timezone)
              .locale(localization.locale)
              .local()
              .diff(now),
          ),
      ]),
    [localization.locale, now, unsorted],
  );

  return sorted;
}

export function useShows(instances: ReturnType<typeof useInstances>) {
  return useMemo(
    () =>
      uniqBy(
        instances
          .map((instance) => instance.event.show as InstancesModelsShow | null)
          .filter((show) => show !== null),
        (show) => show.id,
      ),
    [instances],
  );
}

export function useInitialValues(
  initialValues: ReadyFormInitialValues | undefined,
  instances: ReturnType<typeof useInstances>,
) {
  const [instanceEvent, instanceStart, instanceDuration] =
    initialValues?.instance
      ? initialValues.instance.split("/")
      : [null, null, null];

  const found = instances.find(
    (instance) =>
      instance.event.id === instanceEvent &&
      instance.start === instanceStart &&
      instance.duration === instanceDuration,
  );
  const selected = found ?? instances[0];

  return useMemo(
    () => ({
      force: initialValues?.force ?? false,
      instance: selected
        ? `${selected.event.id}/${selected.start}/${selected.duration}`
        : null,
      record: initialValues?.record ?? false,
      start: initialValues?.start ?? "hard",
      title:
        found && initialValues?.title
          ? initialValues.title
          : ((selected?.event.show as InstancesModelsShow | null | undefined)
              ?.title ?? ""),
    }),
    [selected],
  );
}

export function useSelectedShow(
  initialValues: ReadyFormInitialValues,
  instances: ReturnType<typeof useInstances>,
) {
  const [instanceEvent, instanceStart, instanceDuration] =
    initialValues.instance
      ? initialValues.instance.split("/")
      : [null, null, null];

  const selected = instances.find(
    (instance) =>
      instance.event.id === instanceEvent &&
      instance.start === instanceStart &&
      instance.duration === instanceDuration,
  );

  return useState(
    selected?.event.show
      ? (selected.event.show as InstancesModelsShow).id
      : null,
  );
}

export function useFilteredInstances(
  instances: ReturnType<typeof useInstances>,
  show: ReturnType<typeof useSelectedShow>[0],
) {
  return useMemo(
    () =>
      instances.filter(
        (instance) =>
          (instance.event.show
            ? (instance.event.show as InstancesModelsShow).id
            : null) === show,
      ),
    [instances, show],
  );
}

export function useEventsCreateMutation() {
  return useMutation(
    orpcClientSideQueryClient.core.events.create.mutationOptions({
      meta: {
        awaits: [orpcClientSideQueryClient.core.instances.list.key()],
      },
    }),
  );
}
