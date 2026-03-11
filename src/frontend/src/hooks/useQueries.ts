import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { FocusSession, UserStats } from "../backend.d";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useGetAllSessions() {
  const { actor, isFetching } = useActor();
  return useQuery<FocusSession[]>({
    queryKey: ["sessions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSessions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserStats() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery<UserStats>({
    queryKey: ["userStats"],
    queryFn: async () => {
      if (!actor || !identity) {
        return {
          currentStreakDays: 0n,
          totalSessionsCompleted: 0n,
          totalFocusMinutes: 0n,
        };
      }
      const principal = identity.getPrincipal();
      return actor.getUserStats(principal);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateSession() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      subject,
      durationMinutes,
    }: { subject: string; durationMinutes: number }) => {
      if (!actor) throw new Error("No actor");
      return actor.createSession(subject, BigInt(durationMinutes));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      queryClient.invalidateQueries({ queryKey: ["userStats"] });
    },
  });
}

export function useCompleteSession() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.completeSession(sessionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      queryClient.invalidateQueries({ queryKey: ["userStats"] });
    },
  });
}
