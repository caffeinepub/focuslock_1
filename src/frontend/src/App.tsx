import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import ActiveSession from "./components/ActiveSession";
import CompletionScreen from "./components/CompletionScreen";
import HomeScreen from "./components/HomeScreen";

const queryClient = new QueryClient();

export interface ActiveSessionData {
  sessionId: bigint;
  subject: string;
  durationMinutes: number;
  startTimestamp: number;
}

type Screen = "home" | "active" | "completion";

const STORAGE_KEY = "focuslock_active_session";

function serializeSession(data: ActiveSessionData): string {
  return JSON.stringify({
    ...data,
    sessionId: data.sessionId.toString(),
  });
}

function deserializeSession(raw: string): ActiveSessionData | null {
  try {
    const parsed = JSON.parse(raw);
    return {
      ...parsed,
      sessionId: BigInt(parsed.sessionId),
    };
  } catch {
    return null;
  }
}

function AppContent() {
  const [screen, setScreen] = useState<Screen>("home");
  const [sessionData, setSessionData] = useState<ActiveSessionData | null>(
    null,
  );

  // Restore active session from localStorage on load
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data = deserializeSession(stored);
      if (data) {
        const elapsed = (Date.now() - data.startTimestamp) / 1000;
        const totalSeconds = data.durationMinutes * 60;
        if (elapsed < totalSeconds) {
          setSessionData(data);
          setScreen("active");
        } else {
          // Session already expired
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    }
  }, []);

  const handleSessionStart = (data: ActiveSessionData) => {
    localStorage.setItem(STORAGE_KEY, serializeSession(data));
    setSessionData(data);
    setScreen("active");
  };

  const handleSessionComplete = () => {
    setScreen("completion");
  };

  const handleStartAnother = () => {
    setSessionData(null);
    setScreen("home");
  };

  return (
    <div className="font-body">
      {screen === "home" && <HomeScreen onSessionStart={handleSessionStart} />}
      {screen === "active" && sessionData && (
        <ActiveSession
          sessionData={sessionData}
          onComplete={handleSessionComplete}
        />
      )}
      {screen === "completion" && sessionData && (
        <CompletionScreen
          sessionData={sessionData}
          onStartAnother={handleStartAnother}
        />
      )}
      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
