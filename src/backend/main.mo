import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Principal "mo:core/Principal";

actor {
  type SessionId = Int;
  type UserId = Principal;

  type FocusSession = {
    id : SessionId;
    subject : Text;
    plannedDurationMinutes : Nat;
    startTime : Time.Time;
    endTime : ?Time.Time;
    completed : Bool;
  };

  type UserStats = {
    totalSessionsCompleted : Nat;
    totalFocusMinutes : Nat;
    currentStreakDays : Nat;
  };

  module FocusSession {
    public func new(id : SessionId, subject : Text, plannedDurationMinutes : Nat, startTime : Time.Time) : FocusSession {
      {
        id;
        subject;
        plannedDurationMinutes;
        startTime;
        endTime = null;
        completed = false;
      };
    };
  };

  let sessions = Map.empty<SessionId, FocusSession>();
  let userStats = Map.empty<UserId, UserStats>();

  public shared ({ caller }) func createSession(subject : Text, plannedDurationMinutes : Nat) : async SessionId {
    let sessionId = Time.now();
    let session = FocusSession.new(sessionId, subject, plannedDurationMinutes, Time.now());
    sessions.add(sessionId, session);
    sessionId;
  };

  public shared ({ caller }) func completeSession(sessionId : SessionId) : async () {
    switch (sessions.get(sessionId)) {
      case (null) { Runtime.trap("Session not found") };
      case (?session) {
        if (session.completed) { Runtime.trap("Session already completed") };
        let updatedSession : FocusSession = {
          id = session.id;
          subject = session.subject;
          plannedDurationMinutes = session.plannedDurationMinutes;
          startTime = session.startTime;
          endTime = ?Time.now();
          completed = true;
        };
        sessions.add(sessionId, updatedSession);
      };
    };
  };

  public query ({ caller }) func getAllSessions() : async [FocusSession] {
    sessions.values().toArray();
  };

  public query ({ caller }) func getUserStats(userId : UserId) : async UserStats {
    switch (userStats.get(userId)) {
      case (null) { Runtime.trap("User stats not found") };
      case (?stats) { stats };
    };
  };
};
