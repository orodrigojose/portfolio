export const MOTION = {
  route: {
    exitMs: 80,
    enterMs: 300,
    enterDelayMs: 90,
    reducedMs: 160,
    mobile: { exitMs: 65, enterMs: 250, enterDelayMs: 70, travel: "8px" },
    easing: "cubic-bezier(0.22, 0.7, 0.25, 1)",
    exitEasing: "cubic-bezier(0.4, 0, 0.2, 1)",
    travel: "14px",
  },
  reveal: {
    durationMs: 480,
    easing: "cubic-bezier(0.16, 1, 0.3, 1)",
  },
  mascot: {
    entranceMs: 560,
    recoveryMs: 680,
    blinkMinMs: 1800,
    blinkRangeMs: 2600,
    idleAmplitude: 1.4,
    gazeLimit: 2.2,
  },
  loadingIndicatorDelayMs: 140,
  navigationTimeoutMs: 5000,
} as const;

const animation = (name: string, duration: string, easing: string, delay: string = "0ms") => ({
  name,
  duration,
  delay,
  easing,
  fillMode: "both",
});

export const ROUTE_TRANSITION = {
  forwards: {
    old: animation("route-page-exit-forward", "var(--motion-route-exit)", MOTION.route.exitEasing),
    new: animation("route-page-enter-forward", "var(--motion-route-enter)", MOTION.route.easing, "var(--motion-route-enter-delay)"),
  },
  backwards: {
    old: animation("route-page-exit-back", "var(--motion-route-exit)", MOTION.route.exitEasing),
    new: animation("route-page-enter-back", "var(--motion-route-enter)", MOTION.route.easing, "var(--motion-route-enter-delay)"),
  },
};

export const MOTION_STYLE = [
  `--motion-route-exit:${MOTION.route.exitMs}ms`,
  `--motion-route-enter:${MOTION.route.enterMs}ms`,
  `--motion-route-enter-delay:${MOTION.route.enterDelayMs}ms`,
  `--motion-route-travel:${MOTION.route.travel}`,
  `--motion-reveal-duration:${MOTION.reveal.durationMs}ms`,
  `--motion-reveal-easing:${MOTION.reveal.easing}`,
].join(";");
