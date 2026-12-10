import { queryOptions } from "@tanstack/react-query";
import { listSharedJobs } from "./shared-jobs.functions";

export type { SharedJob } from "./shared-jobs.functions";

export const sharedJobsQuery = (q: string, trade: string, town: string) =>
  queryOptions({
    queryKey: ["shared-jobs", q, trade, town],
    queryFn: () => listSharedJobs({ data: { q, trade, town } }),
  });
