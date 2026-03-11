import { Lock, Shield } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ActiveSessionData } from "../App";
import { useCompleteSession } from "../hooks/useQueries";

const QUOTES = [
  "The secret of getting ahead is getting started.",
  "Focus is not about saying yes to the thing you have to focus on. It means saying no to the hundred other good ideas.",
  "Deep work is the ability to focus without distraction on a cognitively demanding task.",
  "You don't have to be great to start, but you have to start to be great.",
  "The successful warrior is the average person with laser-like focus.",
  "Concentrate all your thoughts upon the work at hand. The sun's rays do not burn until brought to a focus.",
  "It's not that I'm so smart, it's just that I stay with problems longer.",
  "Discipline is the bridge between goals and accomplishment.",
  "Energy follows attention. Where focus goes, power flows.",
  "One hour of focused work beats eight hours of distracted effort.",
  "Your future self is watching. Make them proud.",
  "The mind is sharper and keener in seclusion and uninterrupted solitude.",
];

const RADIUS = 130;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface Props {
  sessionData: ActiveSessionData;
  onComplete: () => void;
}

export default function ActiveSession({ sessionData, onComplete }: Props) {
  const totalSeconds = sessionData.durationMinutes * 60;
  const elapsed = Math.floor((Date.now() - sessionData.startTimestamp) / 1000);
  const initialRemaining = Math.max(0, totalSeconds - elapsed);

  const [remainingSeconds, setRemainingSeconds] = useState(initialRemaining);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [quoteVisible, setQuoteVisible] = useState(true);
  const completeSession = useCompleteSession();
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const sessionIdRef = useRef(sessionData.sessionId);
  const mutateRef = useRef(completeSession.mutateAsync);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  });
  useEffect(() => {
    mutateRef.current = completeSession.mutateAsync;
  });

  const handleComplete = useCallback(async () => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      await mutateRef.current(sessionIdRef.current);
    } catch {
      // continue even if backend call fails
    }
    localStorage.removeItem("focuslock_active_session");
    onCompleteRef.current();
  }, []);

  // Countdown timer - runs once on mount
  useEffect(() => {
    if (initialRemaining <= 0) {
      handleComplete();
      return;
    }
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [handleComplete, initialRemaining]);

  // Quote cycling
  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteVisible(false);
      setTimeout(() => {
        setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
        setQuoteVisible(true);
      }, 600);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const progress =
    totalSeconds > 0 ? (totalSeconds - remainingSeconds) / totalSeconds : 0;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const timeString = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const progressPercent = Math.round(progress * 100);

  return (
    <div
      data-ocid="session.panel"
      className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: "oklch(10 0.025 265)",
        backgroundImage:
          "radial-gradient(ellipse 70% 60% at 50% 0%, oklch(22 0.08 280 / 0.5) 0%, transparent 60%), radial-gradient(ellipse 50% 40% at 80% 100%, oklch(18 0.06 240 / 0.4) 0%, transparent 50%)",
      }}
    >
      {/* Background grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(oklch(50 0.04 265 / 0.05) 1px, transparent 1px), linear-gradient(90deg, oklch(50 0.04 265 / 0.05) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4" style={{ color: "oklch(75 0.22 210)" }} />
          <span
            className="font-display font-bold text-sm"
            style={{ color: "oklch(75 0.22 210)" }}
          >
            FocusLock
          </span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass-card">
          <Shield className="w-3 h-3" style={{ color: "oklch(75 0.22 25)" }} />
          <span
            className="text-xs font-medium"
            style={{ color: "oklch(80 0.08 35)" }}
          >
            Session Locked
          </span>
        </div>
      </div>

      {/* Subject */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8 text-center"
      >
        <p className="text-sm text-muted-foreground uppercase tracking-widest mb-1">
          Studying
        </p>
        <h1
          className="font-display font-bold text-3xl md:text-4xl"
          style={{ color: "oklch(92 0.05 210)" }}
        >
          {sessionData.subject}
        </h1>
      </motion.div>

      {/* Timer Ring */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, type: "spring", bounce: 0.25 }}
        className="relative mb-8"
      >
        <svg
          width="320"
          height="320"
          viewBox="0 0 320 320"
          className="ring-glow"
          data-ocid="session.chart_point"
          role="img"
          aria-label={`Focus timer: ${timeString} remaining`}
        >
          <title>Focus countdown timer</title>
          {/* Background ring */}
          <circle
            cx="160"
            cy="160"
            r={RADIUS}
            fill="none"
            stroke="oklch(30 0.04 265)"
            strokeWidth="8"
          />
          {/* Progress ring */}
          <circle
            cx="160"
            cy="160"
            r={RADIUS}
            fill="none"
            stroke="oklch(75 0.22 210)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 160 160)"
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
          {/* Inner glow ring */}
          <circle
            cx="160"
            cy="160"
            r={RADIUS - 4}
            fill="none"
            stroke="oklch(75 0.22 210 / 0.15)"
            strokeWidth="1"
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-display font-bold leading-none glow-text-cyan"
            style={{
              fontSize: "clamp(3rem, 8vw, 4.5rem)",
              color: "oklch(92 0.08 210)",
            }}
          >
            {timeString}
          </span>
          <span className="text-sm text-muted-foreground mt-2">
            {progressPercent}% complete
          </span>
          <span
            className="text-xs mt-1"
            style={{ color: "oklch(60 0.04 265)" }}
          >
            {sessionData.durationMinutes} min session
          </span>
        </div>
      </motion.div>

      {/* Quote */}
      <div className="max-w-md mx-auto px-6 text-center mb-8 min-h-[60px] flex items-center">
        <AnimatePresence mode="wait">
          {quoteVisible && (
            <motion.p
              key={quoteIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
              className="text-sm leading-relaxed"
              style={{ color: "oklch(65 0.04 265)" }}
            >
              &ldquo;{QUOTES[quoteIndex]}&rdquo;
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-sm px-8">
        <div
          className="h-1 rounded-full overflow-hidden"
          style={{ background: "oklch(25 0.03 265)" }}
        >
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${progressPercent}%`,
              background:
                "linear-gradient(90deg, oklch(65 0.18 240), oklch(75 0.22 210))",
            }}
          />
        </div>
      </div>

      {/* Bottom message */}
      <p
        className="absolute bottom-6 text-xs text-center px-4"
        style={{ color: "oklch(40 0.03 265)" }}
      >
        I understand this session cannot be stopped until the timer ends
      </p>
    </div>
  );
}
