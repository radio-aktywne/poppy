"use client";

import { msg } from "@lingui/core/macro";
import { PageHeader } from "@radio-aktywne/ui";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Suspense, useEffect } from "react";

import type { StreamWidgetInput } from "./types";

import { useLocalization } from "../../../../isomorphic/localization/hooks/use-localization";
import { orpcClientSideQueryClient } from "../../../orpc/vars/clients";
import { useStream } from "../../hooks/use-stream";
import { IdleWidget } from "./components/idle-widget";
import { LiveWidget } from "./components/live-widget";
import { LoadingPanel } from "./components/loading-panel";
import { ReadyWidget } from "./components/ready-widget";

export function StreamWidget({}: StreamWidgetInput) {
  const { localization } = useLocalization();

  const queryClient = useQueryClient();

  const { state } = useStream();

  const streamCheckQuery = useSuspenseQuery(
    orpcClientSideQueryClient.core.stream.check.queryOptions({
      gcTime: 0,
      refetchInterval: 1000,
      staleTime: 1000,
    }),
  );

  const color = streamCheckQuery.data.instance ? "ra-red" : undefined;

  useEffect(() => {
    void queryClient.invalidateQueries();
  }, [state.state, queryClient]);

  return (
    <>
      <PageHeader title={localization.localize(msg({ message: "Studio" }))} />
      <Suspense fallback={<LoadingPanel color={color} />}>
        {(() => {
          switch (state.state) {
            case "idle":
              return <IdleWidget color={color} />;
            case "live":
              return <LiveWidget color={color} />;
            case "ready":
              return <ReadyWidget color={color} />;
            default:
              return <LoadingPanel color={color} />;
          }
        })()}
      </Suspense>
    </>
  );
}
