import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BookOpen,
  Brain,
  ChevronRight,
  Clock,
  Lock,
  Star,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { ActiveSessionData } from "../App";
import {
  useCreateSession,
  useGetAllSessions,
  useGetUserStats,
} from "../hooks/useQueries";

const DURATION_PRESETS = [
  { label: "25m", value: 25 },
  { label: "45m", value: 45 },
  { label: "60m", value: 60 },
  { label: "90m", value: 90 },
  { label: "2hr", value: 120 },
];

const SUBJECT_SUGGESTIONS = [
  "Mathematics",
  "Physics",
  "History",
  "Reading",
  "Programming",
  "Biology",
];

interface Props {
  onSessionStart: (data: ActiveSessionData) => void;
}

export default function HomeScreen({ onSessionStart }: Props) {
  const [subject, setSubject] = useState("");
  const [selectedDuration, setSelectedDuration] = useState(25);
  const [customDuration, setCustomDuration] = useState("");
  const [isCustom, setIsCustom] = useState(false);

  const { data: sessions = [] } = useGetAllSessions();
  const { data: stats } = useGetUserStats();
  const createSession = useCreateSession();

  const effectiveDuration = isCustom
    ? Number.parseInt(customDuration) || 0
    : selectedDuration;

  const handleStart = async () => {
    if (!subject.trim() || effectiveDuration < 1) return;
    const sessionId = await createSession.mutateAsync({
      subject: subject.trim(),
      durationMinutes: effectiveDuration,
    });
    onSessionStart({
      sessionId,
      subject: subject.trim(),
      durationMinutes: effectiveDuration,
      startTimestamp: Date.now(),
    });
  };

  const recentSessions = [...sessions]
    .sort((a, b) => Number(b.startTime - a.startTime))
    .slice(0, 5);

  const totalHours = stats
    ? Math.round(Number(stats.totalFocusMinutes) / 60)
    : 0;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-5 border-b border-border/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl glass-card flex items-center justify-center glow-cyan lock-pulse">
            <Lock className="w-5 h-5" style={{ color: "oklch(75 0.22 210)" }} />
          </div>
          <span
            className="font-display font-bold text-xl tracking-tight"
            style={{ color: "oklch(75 0.22 210)" }}
          >
            FocusLock
          </span>
        </div>
        <div className="text-xs text-muted-foreground">Study Enforcer</div>
      </header>

      <main className="flex-1 px-4 py-8 max-w-2xl mx-auto w-full">
        {/* Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-3 gap-3 mb-8"
        >
          {[
            {
              icon: BookOpen,
              label: "Sessions",
              value: stats
                ? Number(stats.totalSessionsCompleted).toString()
                : "0",
            },
            { icon: Clock, label: "Hours", value: totalHours.toString() },
            {
              icon: Zap,
              label: "Streak",
              value: `${stats ? Number(stats.currentStreakDays) : 0}d`,
            },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="glass-card rounded-xl p-4 flex flex-col items-center gap-1"
            >
              <Icon
                className="w-4 h-4 mb-1"
                style={{ color: "oklch(75 0.22 210)" }}
              />
              <span
                className="font-display font-bold text-2xl"
                style={{ color: "oklch(92 0.05 210)" }}
              >
                {value}
              </span>
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </motion.div>

        {/* Setup Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass-card rounded-2xl p-6 mb-6"
        >
          <div className="flex items-center gap-2 mb-5">
            <Brain
              className="w-5 h-5"
              style={{ color: "oklch(75 0.22 210)" }}
            />
            <h2 className="font-display font-semibold text-lg">
              New Focus Session
            </h2>
          </div>

          {/* Subject Input */}
          <div className="mb-5">
            <label
              htmlFor="subject-input"
              className="text-sm text-muted-foreground mb-2 block"
            >
              What are you studying?
            </label>
            <Input
              id="subject-input"
              data-ocid="home.input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Mathematics, Physics, Reading..."
              className="bg-input/50 border-border/50 focus:border-accent/60 h-11 text-sm"
              onKeyDown={(e) => e.key === "Enter" && handleStart()}
            />
            {/* Quick subject suggestions */}
            <div className="flex flex-wrap gap-2 mt-2">
              {SUBJECT_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSubject(s)}
                  className="text-xs px-3 py-1 rounded-full border border-border/40 text-muted-foreground hover:border-accent/50 hover:text-foreground transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Duration Selector */}
          <div className="mb-6">
            <label
              htmlFor="custom-duration-input"
              className="text-sm text-muted-foreground mb-3 block"
            >
              Session Duration
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {DURATION_PRESETS.map(({ label, value }) => (
                <button
                  key={value}
                  type="button"
                  data-ocid="home.tab"
                  onClick={() => {
                    setSelectedDuration(value);
                    setIsCustom(false);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    !isCustom && selectedDuration === value
                      ? "text-background font-semibold shadow-glow-sm"
                      : "glass-card text-muted-foreground hover:text-foreground"
                  }`}
                  style={
                    !isCustom && selectedDuration === value
                      ? {
                          background: "oklch(75 0.22 210)",
                          boxShadow: "0 0 12px oklch(75 0.22 210 / 0.4)",
                        }
                      : {}
                  }
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                data-ocid="home.tab"
                onClick={() => setIsCustom(true)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isCustom
                    ? "text-background font-semibold"
                    : "glass-card text-muted-foreground hover:text-foreground"
                }`}
                style={
                  isCustom
                    ? {
                        background: "oklch(75 0.22 210)",
                        boxShadow: "0 0 12px oklch(75 0.22 210 / 0.4)",
                      }
                    : {}
                }
              >
                Custom
              </button>
            </div>
            {isCustom && (
              <div className="flex items-center gap-2">
                <Input
                  id="custom-duration-input"
                  type="number"
                  min="1"
                  max="480"
                  value={customDuration}
                  onChange={(e) => setCustomDuration(e.target.value)}
                  placeholder="Enter minutes"
                  className="bg-input/50 border-border/50 h-10 text-sm max-w-[180px]"
                />
                <span className="text-sm text-muted-foreground">minutes</span>
              </div>
            )}
          </div>

          {/* Warning */}
          <div
            className="flex items-start gap-2 p-3 rounded-lg mb-5"
            style={{
              background: "oklch(55 0.22 25 / 0.12)",
              border: "1px solid oklch(55 0.22 25 / 0.25)",
            }}
          >
            <Lock
              className="w-4 h-4 mt-0.5 shrink-0"
              style={{ color: "oklch(75 0.15 35)" }}
            />
            <p className="text-xs" style={{ color: "oklch(80 0.08 35)" }}>
              <span className="font-semibold">Warning:</span> Once started, your
              session <span className="font-semibold">cannot be stopped</span>{" "}
              until the timer reaches zero. Stay committed.
            </p>
          </div>

          {/* Start Button */}
          <Button
            data-ocid="home.primary_button"
            onClick={handleStart}
            disabled={
              !subject.trim() ||
              effectiveDuration < 1 ||
              createSession.isPending
            }
            className="w-full h-12 font-display font-bold text-base tracking-wide transition-all duration-300"
            style={{
              background:
                subject.trim() && effectiveDuration >= 1
                  ? "oklch(75 0.22 210)"
                  : undefined,
              boxShadow:
                subject.trim() && effectiveDuration >= 1
                  ? "0 0 20px oklch(75 0.22 210 / 0.35), 0 4px 15px oklch(75 0.22 210 / 0.2)"
                  : undefined,
              color: "oklch(14 0.02 260)",
            }}
          >
            {createSession.isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-background/40 border-t-background rounded-full animate-spin" />
                Starting...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Lock In &amp; Start Session
              </span>
            )}
          </Button>
        </motion.div>

        {/* Recent Sessions */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-widest">
              Recent Sessions
            </h3>
            <Star className="w-4 h-4 text-muted-foreground" />
          </div>

          {recentSessions.length === 0 ? (
            <div
              data-ocid="history.empty_state"
              className="glass-card rounded-xl p-8 text-center"
            >
              <BookOpen className="w-8 h-8 mx-auto mb-3 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">
                No sessions yet. Start your first focus session!
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentSessions.map((session, idx) => {
                const markers = [
                  "history.item.1",
                  "history.item.2",
                  "history.item.3",
                  "history.item.4",
                  "history.item.5",
                ];
                return (
                  <div
                    key={String(session.id)}
                    data-ocid={markers[idx]}
                    className="glass-card rounded-xl px-4 py-3 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ background: "oklch(75 0.22 210 / 0.15)" }}
                      >
                        <BookOpen
                          className="w-4 h-4"
                          style={{ color: "oklch(75 0.22 210)" }}
                        />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{session.subject}</p>
                        <p className="text-xs text-muted-foreground">
                          {Number(session.plannedDurationMinutes)} min
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {session.completed ? (
                        <span
                          className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{
                            background: "oklch(60 0.18 160 / 0.2)",
                            color: "oklch(75 0.15 160)",
                          }}
                        >
                          Completed
                        </span>
                      ) : (
                        <span
                          className="text-xs px-2 py-0.5 rounded-full"
                          style={{
                            background: "oklch(75 0.22 210 / 0.15)",
                            color: "oklch(75 0.22 210)",
                          }}
                        >
                          Active
                        </span>
                      )}
                      <ChevronRight className="w-3 h-3 text-muted-foreground" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-muted-foreground/50">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-muted-foreground transition-colors"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
