"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useSettings } from "@/lib/SettingsContext";

interface CardProps {
  title?: string;
  subtitle?: string;
  /** Small chip rendered next to the title, e.g. a match-context badge */
  contextBadge?: React.ReactNode;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function Card({
  title,
  subtitle,
  contextBadge,
  headerAction,
  children,
  className,
  delay = 0,
}: CardProps) {
  const { animationsEnabled } = useSettings();

  const Wrapper = animationsEnabled ? motion.div : "div";
  const wrapperProps = animationsEnabled
    ? {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45, delay, ease: "easeOut" },
      }
    : {};

  return (
    <Wrapper
      {...(wrapperProps as any)}
      className={cn(
        "rounded-xl border border-aqx-border bg-aqx-surface p-6 transition-[border-color] duration-200 hover:border-aqx-text-muted/35",
        className
      )}
    >
      {(title || headerAction) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {title && (
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[15px] font-semibold tracking-tight text-aqx-text">
                  {title}
                </h3>
                {contextBadge}
              </div>
            )}
            {subtitle && (
              <p className="mt-0.5 text-[13px] text-aqx-text-muted">{subtitle}</p>
            )}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      )}
      {children}
    </Wrapper>
  );
}
