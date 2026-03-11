import { Button } from "@/components/ui/button";
import { BookOpen, Clock, Trophy, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ActiveSessionData } from "../App";
import { useGetUserStats } from "../hooks/useQueries";

const CONFETTI_COLORS = [
  "oklch(75 0.22 210)",
  "oklch(70 0.2 290)",
  "oklch(75 0.2 160)",
  "oklch(80 0.18 50)",
  "oklch(72 0.2 320)",
];

function ConfettiParticle({
  color,
  left,
  delay,
  duration,
}: { color: string; left: number; delay: number; duration: number }) {
  return (
    <div
      className="confetti-particle"
      style={{
        left: `${left}%`,
        backgroundColor: color,
        animationDelay: `${delay}s`,
        animationDuration: `${duration}s`,
        borderRadius: Math.random() > 0.5 ? "50%" : "2px",
        width: `${4 + Math.random() * 8}px`,
        height: `${4 + Math.random() * 8}px`,
      }}
    />
  );
}

interface Props {
  sessionData: ActiveSessionData;
  onStartAnother: () => void;
}

export default function CompletionScreen({
  sessionData,
  onStartAnother,
}: Props) {
  const [particles, setParticles] = useState<
    Array<{
      id: number;
      color: string;
      left: number;
      delay: number;
      duration: number;
    }>
  >([]);
  const { data: stats } = useGetUserStats();

  useEffect(() => {
    const generated = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      left: Math.random() * 100,
      delay: Math.random() * 3,
      duration: 3 + Math.random() * 4,
    }));
    setParticles(generated);
    const timer = setTimeout(() => setParticles([]), 8000);
    return () => clearTimeout(timer);
  }, []);

  const totalHours = stats
    ? Math.round(Number(stats.totalFocusMinutes) / 60)
    : 0;

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden"
      style={{
        background: "oklch(12 0.03 265)",
        backgroundImage: `
          radial-gradient(ellipse 60% 50% at 50% 0%, oklch(25 0.08 165 / 0.4) 0%, transparent 60%),
          radial-gradient(ellipse 40% 40% at 80% 80%, oklch(20 0.06 280 / 0.3) 0%, transparent 50%)
        `,
      }}
    >
      {/* Confetti */}
      {particles.map((p) => (
        <ConfettiParticle key={p.id} {...p} />
      ))}

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, type: "spring", bounce: 0.3 }}
        className="w-full max-w-md text-center"
      >
        {/* Trophy */}
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-6"
          style={{
            background:
              "linear-gradient(135deg, oklch(70 0.2 50), oklch(75 0.22 35))",
            boxShadow:
              "0 0 30px oklch(72 0.2 50 / 0.4), 0 8px 30px oklch(70 0.2 50 / 0.2)",
          }}
        >
          <Trophy
            className="w-12 h-12"
            style={{ color: "oklch(14 0.02 260)" }}
          />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="font-display font-bold text-4xl mb-2"
          style={{ color: "oklch(92 0.06 160)" }}
        >
          Session Complete!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          className="text-muted-foreground text-sm mb-8"
        >
          You crushed it. Your brain thanks you.
        </motion.p>

        {/* Session Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="glass-card rounded-2xl p-5 mb-6 text-left"
        >
          <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            Session Summary
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <BookOpen
                  className="w-4 h-4"
                  style={{ color: "oklch(75 0.22 210)" }}
                />
                Subject
              </span>
              <span className="text-sm font-semibold">
                {sessionData.subject}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock
                  className="w-4 h-4"
                  style={{ color: "oklch(75 0.22 210)" }}
                />
                Duration
              </span>
              <span className="text-sm font-semibold">
                {sessionData.durationMinutes} minutes
              </span>
            </div>
          </div>
        </motion.div>

        {/* Updated Overall Stats */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="grid grid-cols-3 gap-3 mb-8"
          >
            {[
              {
                icon: BookOpen,
                label: "Total Sessions",
                value: Number(stats.totalSessionsCompleted).toString(),
              },
              {
                icon: Clock,
                label: "Total Hours",
                value: totalHours.toString(),
              },
              {
                icon: Zap,
                label: "Streak",
                value: `${Number(stats.currentStreakDays)}d`,
              },
            ].map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="glass-card rounded-xl p-3 flex flex-col items-center gap-1"
              >
                <Icon
                  className="w-4 h-4"
                  style={{ color: "oklch(75 0.22 210)" }}
                />
                <span
                  className="font-display font-bold text-xl"
                  style={{ color: "oklch(92 0.05 210)" }}
                >
                  {value}
                </span>
                <span className="text-xs text-muted-foreground text-center leading-tight">
                  {label}
                </span>
              </div>
            ))}
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5 }}
        >
          <Button
            data-ocid="completion.primary_button"
            onClick={onStartAnother}
            className="w-full h-12 font-display font-bold text-base"
            style={{
              background: "oklch(75 0.22 210)",
              boxShadow: "0 0 20px oklch(75 0.22 210 / 0.35)",
              color: "oklch(14 0.02 260)",
            }}
          >
            Start Another Session
          </Button>
        </motion.div>
      </motion.div>

      {/* Footer */}
      <div className="absolute bottom-4 text-xs text-muted-foreground/40">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-muted-foreground/60 transition-colors"
        >
          caffeine.ai
        </a>
      </div>
    </div>
  );
}
