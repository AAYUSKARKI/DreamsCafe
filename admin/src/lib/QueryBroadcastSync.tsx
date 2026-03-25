import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getBroadcastChannel,
  shouldIgnoreBroadcast,
} from "./queryBroadcast";

type SyncMessage = {
  source: string;
  queryKey: readonly unknown[];
};

export function QueryBroadcastSync() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = getBroadcastChannel();
    if (!channel) return;

    const handleMessage = (event: MessageEvent<SyncMessage>) => {
      if (shouldIgnoreBroadcast(event.data?.source)) return;
      if (!Array.isArray(event.data?.queryKey)) return;

      void queryClient
        .invalidateQueries({
          queryKey: event.data.queryKey,
        })
        .then(() =>
          queryClient.refetchQueries({
            queryKey: event.data.queryKey,
            type: "active",
          })
        );
    };

    channel.addEventListener("message", handleMessage);

    return () => {
      channel.removeEventListener("message", handleMessage);
    };
  }, [queryClient]);

  return null;
}
