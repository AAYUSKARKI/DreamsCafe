import type { QueryClient } from "@tanstack/react-query";

type SyncMessage = {
  source: string;
  queryKey: readonly unknown[];
};

const CHANNEL_NAME = "dreams-cafe-admin-query-sync";
const SOURCE_ID =
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `fallback-${Math.random().toString(36).slice(2)}`;

let channel: BroadcastChannel | null = null;

export const getBroadcastChannel = () => {
  if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
    return null;
  }

  if (!channel) {
    channel = new BroadcastChannel(CHANNEL_NAME);
  }

  return channel;
};

export const shouldIgnoreBroadcast = (source: string | undefined) =>
  source === SOURCE_ID;

export const broadcastQueryInvalidation = (queryKey: readonly unknown[]) => {
  getBroadcastChannel()?.postMessage({
    source: SOURCE_ID,
    queryKey,
  } satisfies SyncMessage);
};

export const invalidateAndBroadcast = async (
  queryClient: QueryClient,
  queryKey: readonly unknown[]
) => {
  await queryClient.invalidateQueries({ queryKey });
  await queryClient.refetchQueries({ queryKey, type: "active" });
  broadcastQueryInvalidation(queryKey);
};
