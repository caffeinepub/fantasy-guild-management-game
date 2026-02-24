import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface EventHistoryEntry {
    eventId: string;
    timestamp: bigint;
    outcome: string;
    eventType: string;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface AIInteractionHistoryEntry {
    context: string;
    adviceGiven: string;
    timestamp: bigint;
    npcName: string;
    interactionId: string;
}
export interface GameState {
    resources: Array<[string, bigint]>;
    guildMembers: Array<[string, string]>;
    aiInteractionHistory: Array<AIInteractionHistoryEntry>;
    missions: Array<[string, string]>;
    eventHistory: Array<EventHistoryEntry>;
}
export interface UserProfile {
    name: string;
}
export interface http_header {
    value: string;
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAIAdvice(context: string): Promise<string>;
    getAIInteractionHistory(): Promise<Array<AIInteractionHistoryEntry>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEventHistory(): Promise<Array<EventHistoryEntry>>;
    getGuildMembers(): Promise<Array<[string, string]>>;
    getMissions(): Promise<Array<[string, string]>>;
    getResources(): Promise<Array<[string, bigint]>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initializeAccessControl(): Promise<void>;
    initializeGuild(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    loadGameState(): Promise<GameState | null>;
    recordEvent(eventId: string, eventType: string, outcome: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveGameState(gameState: GameState): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
}