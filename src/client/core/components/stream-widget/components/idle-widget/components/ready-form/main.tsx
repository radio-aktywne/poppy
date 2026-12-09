import { msg } from "@lingui/core/macro";
import {
  Button,
  Checkbox,
  Container,
  Group,
  InputWrapper,
  Modal,
  Select,
  Stack,
  TextInput,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Panel } from "@radio-aktywne/ui";
import { Suspense, useCallback, useEffect, useState } from "react";
import { TbArrowRight } from "react-icons/tb";

import type { InstancesModelsShow } from "../../../../../../../../common/apis/beaver/types";
import type { ReadyFormInput } from "./types";

import { LoadingWidget } from "../../../../../../../../common/core/components/generic/loading-widget";
import { formatRange } from "../../../../../../../../common/dates/lib/format-range";
import { dayjs } from "../../../../../../../../common/dates/vars/dayjs";
import { getValidationIssue } from "../../../../../../../../common/orpc/lib/get-validation-issue";
import { isOrpcDefinedError } from "../../../../../../../../common/orpc/lib/is-orpc-defined-error";
import { useForm } from "../../../../../../../../isomorphic/core/hooks/use-form";
import { useLocalization } from "../../../../../../../../isomorphic/localization/hooks/use-localization";
import { useNotifications } from "../../../../../../../../isomorphic/notifications/hooks/use-notifications";
import {
  CreateEventForm,
  type CreateEventFormSubmitInput,
} from "./components/create-event-form";
import {
  useAvailable,
  useEventsCreateMutation,
  useFilteredInstances,
  useInitialValues,
  useInstances,
  useSelectedShow,
  useShows,
} from "./hooks";
import { Schemas } from "./schemas";

export function ReadyForm({
  color,
  initialValues: initialInitialValues,
  now,
  onError,
  onSubmit,
}: ReadyFormInput) {
  const [modalOpened, { close: closeModal, open: openModal }] =
    useDisclosure(false);
  const [
    eventCreating,
    { close: stopEventCreating, open: startEventCreating },
  ] = useDisclosure(false);

  const { localization } = useLocalization();
  const { notifications } = useNotifications();

  const available = useAvailable();
  const instances = useInstances(now);
  const shows = useShows(instances);
  const initialValues = useInitialValues(initialInitialValues, instances);

  const [selectedShow, setSelectedShow] = useSelectedShow(
    initialValues,
    instances,
  );
  const filteredInstances = useFilteredInstances(instances, selectedShow);

  const eventsCreateMutation = useEventsCreateMutation();

  const [valid, setValid] = useState(
    !!initialValues.instance && !!initialValues.title,
  );
  const [force, setForce] = useState(initialValues.force);

  const { form, handleFormSubmit, submitting } = useForm({
    initialValues: initialValues,
    inputSchema: Schemas.Input,
    onError: onError,
    onSubmit: onSubmit,
    onValuesChange: ({ current }) => {
      setValid(!!current.instance && !!current.title);
      setForce(current.force ?? false);
    },
    outputSchema: Schemas.Output,
  });

  useEffect(() => {
    if (available && force) form.setFieldValue("force", false);
  }, [available, force, form.setFieldValue]);

  const handleShowChange = useCallback(
    (value: null | string) => {
      setSelectedShow(value);

      const instance = instances.find(
        (instance) =>
          ((instance.event.show as InstancesModelsShow | null)?.id ?? null) ===
          value,
      );

      form.setFieldValue(
        "instance",
        instance
          ? `${instance.event.id}/${instance.start}/${instance.duration}`
          : null,
      );

      form.setFieldValue(
        "title",
        (instance?.event.show as InstancesModelsShow | null | undefined)
          ?.title ?? "",
      );
    },
    [form.setFieldValue, instances],
  );

  const handleCreateEventSubmit = useCallback(
    async ({ values }: CreateEventFormSubmitInput) => {
      if (eventCreating) return;

      startEventCreating();

      try {
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

        const event = await eventsCreateMutation.mutateAsync({
          data: {
            duration: dayjs
              .duration(
                dayjs
                  .tz(values.end, timezone)
                  .diff(dayjs.tz(values.start, timezone)),
              )
              .toISOString(),
            showId: values.show,
            start: values.start,
            timezone: timezone,
            type: "live",
          },
          include: { show: true },
        });

        notifications.success({ message: msg({ message: "Event created" }) });

        setSelectedShow(values.show);
        form.setFieldValue("title", event.show?.title ?? "");
        form.setFieldValue(
          "instance",
          `${event.id}/${event.start}/${event.duration}`,
        );

        closeModal();
      } catch (error) {
        if (isOrpcDefinedError(error)) {
          if (error.code === "BAD_REQUEST") {
            notifications.error({ message: msg({ message: "Invalid input" }) });

            return {
              errors: {
                start: getValidationIssue({ error: error, path: "data.start" })
                  .message,
              },
            };
          }

          if (error.code === "CONFLICT") {
            notifications.error({
              message: msg({ message: "Conflicting input" }),
            });

            return;
          }
        }

        notifications.error({
          message: msg({ message: "An unexpected error occurred" }),
        });

        throw error;
      } finally {
        stopEventCreating();
      }
    },
    [
      closeModal,
      eventCreating,
      eventsCreateMutation.mutateAsync,
      form.setFieldValue,
      notifications.error,
      notifications.success,
      startEventCreating,
      stopEventCreating,
    ],
  );

  return (
    <>
      <Modal onClose={closeModal} opened={modalOpened}>
        <Suspense fallback={<LoadingWidget />}>
          <CreateEventForm
            initialValues={{ show: selectedShow }}
            now={now}
            onSubmit={handleCreateEventSubmit}
          />
        </Suspense>
      </Modal>
      <Panel
        color={color}
        component="form"
        footer={
          <Group justify="flex-end">
            <Button
              disabled={(!available && !force) || eventCreating || !valid}
              loading={submitting}
              type="submit"
            >
              {localization.localize(msg({ message: "Ready" }))}
            </Button>
          </Group>
        }
        onSubmit={handleFormSubmit}
        title={localization.localize(msg({ message: "Stream" }))}
      >
        <Container my="auto" py="md" size="xs" w="100%">
          <Stack>
            <Select
              clearable={true}
              data={shows.map((show) => ({
                label: show.title,
                value: show.id,
              }))}
              label={localization.localize(msg({ message: "Show" }))}
              onChange={handleShowChange}
              placeholder={localization.localize(msg({ message: "No show" }))}
              value={selectedShow}
            />
            <Stack align="flex-start" gap="xs">
              <Select
                clearable={true}
                data={filteredInstances.map((instance) => {
                  const start = dayjs
                    .tz(instance.start, instance.event.timezone)
                    .locale(localization.locale)
                    .local();
                  const end = start.add(dayjs.duration(instance.duration));

                  return {
                    label: formatRange({ end: end, start: start }).formatted,
                    value: `${instance.event.id}/${instance.start}/${instance.duration}`,
                  };
                })}
                key={form.key("instance")}
                label={localization.localize(msg({ message: "Instance" }))}
                placeholder={localization.localize(
                  msg({ message: "Select instance" }),
                )}
                required={true}
                w="100%"
                {...form.getInputProps("instance")}
              />
              <Button
                onClick={openModal}
                px={0}
                rightSection={<TbArrowRight />}
                size="compact-sm"
                variant="transparent"
              >
                {localization.localize(
                  msg({ message: "No instance? Create a one-time event" }),
                )}
              </Button>
            </Stack>
            <TextInput
              key={form.key("title")}
              label={localization.localize(msg({ message: "Title" }))}
              placeholder={localization.localize(
                msg({ message: "Enter title" }),
              )}
              required={true}
              {...form.getInputProps("title")}
            />
            <InputWrapper
              label={localization.localize(msg({ message: "Options" }))}
            >
              <Stack gap="xs">
                <Checkbox
                  key={form.key("start")}
                  label={localization.localize(
                    msg({ message: "Use a soft start" }),
                  )}
                  {...form.getInputProps("start", { type: "checkbox" })}
                />
                <Checkbox
                  disabled={available}
                  key={form.key("force")}
                  label={localization.localize(
                    msg({ message: "Replace the current stream" }),
                  )}
                  {...form.getInputProps("force", { type: "checkbox" })}
                />
                <Checkbox
                  key={form.key("record")}
                  label={localization.localize(
                    msg({ message: "Record the stream" }),
                  )}
                  {...form.getInputProps("record", { type: "checkbox" })}
                />
              </Stack>
            </InputWrapper>
          </Stack>
        </Container>
      </Panel>
    </>
  );
}
