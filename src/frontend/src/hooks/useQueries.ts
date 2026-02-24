import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { GameState, UserProfile, AIInteractionHistoryEntry } from '../backend';
import { toast } from 'sonner';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Profile saved successfully!');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save profile: ${error.message}`);
    },
  });
}

// Game State Queries
export function useLoadGameState() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<GameState | null>({
    queryKey: ['gameState'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.loadGameState();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
}

export function useSaveGameState() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (gameState: GameState) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveGameState(gameState);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gameState'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to save game: ${error.message}`);
    },
  });
}

// AI Interaction Queries
export function useGetAIAdvice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (context: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAIAdvice(context);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gameState'] });
      queryClient.invalidateQueries({ queryKey: ['aiInteractionHistory'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to get AI advice: ${error.message}`);
    },
  });
}

export function useGetAIInteractionHistory() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<AIInteractionHistoryEntry[]>({
    queryKey: ['aiInteractionHistory'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAIInteractionHistory();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
}

export function useRecordEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ eventId, eventType, outcome }: { eventId: string; eventType: string; outcome: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.recordEvent(eventId, eventType, outcome);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gameState'] });
      queryClient.invalidateQueries({ queryKey: ['eventHistory'] });
    },
  });
}

// Legacy queries (kept for compatibility)
export function useGetGuildMembers() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[string, string]>>({
    queryKey: ['guildMembers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getGuildMembers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMissions() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[string, string]>>({
    queryKey: ['missions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMissions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetResources() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[string, bigint]>>({
    queryKey: ['resources'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getResources();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useInitializeGuild() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.initializeGuild();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guildMembers'] });
      queryClient.invalidateQueries({ queryKey: ['missions'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
  });
}
