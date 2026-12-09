import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";

import type { LayoutViewInput } from "../../types";
import type { Schemas } from "./schemas";
import type { Keys } from "./types";

import { StatusWidget } from "../../../client/core/components/status-widget";
import { LoadingWidget } from "../../../common/core/components/generic/loading-widget";
import { MainLayout } from "../../../common/core/components/generic/main-layout";
import { Page } from "../../../common/core/components/generic/page";
import { Hydrated } from "../../../isomorphic/generic/components/hydrated";
import { orpcServerSideQueryClient } from "../../../server/orpc/vars/clients";
import { getQueryClient } from "../../../server/query/lib/get-query-client";

export async function MainLayoutView({
  children,
}: LayoutViewInput<typeof Schemas.Path, Keys.Slots>) {
  const { queryClient } = getQueryClient();

  void queryClient.prefetchQuery(
    orpcServerSideQueryClient.core.stream.check.queryOptions(),
  );

  return (
    <MainLayout>
      <Suspense fallback={<LoadingWidget />}>
        <Hydrated fallback={<LoadingWidget />}>
          <Page columns="1fr 3fr">
            <HydrationBoundary state={dehydrate(queryClient)}>
              <StatusWidget />
            </HydrationBoundary>
            {children}
          </Page>
        </Hydrated>
      </Suspense>
    </MainLayout>
  );
}
