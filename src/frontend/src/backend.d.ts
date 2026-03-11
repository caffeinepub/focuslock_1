import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type UserId = Principal;
export type SessionId = bigint;
export type Time = bigint;
export interface FocusSession {
    id: SessionId;
    startTime: Time;
    plannedDurationMinutes: bigint;
    subject: string;
    endTime?: Time;
    completed: boolean;
}
export interface UserStats {
    currentStreakDays: bigint;
    totalSessionsCompleted: bigint;
    totalFocusMinutes: bigint;
}
export interface backendInterface {
    completeSession(sessionId: SessionId): Promise<void>;
    createSession(subject: string, plannedDurationMinutes: bigint): Promise<SessionId>;
    getAllSessions(): Promise<Array<FocusSession>>;
    getUserStats(userId: UserId): Promise<UserStats>;
}
