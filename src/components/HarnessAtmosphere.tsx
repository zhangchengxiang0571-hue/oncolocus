interface HarnessAtmosphereProps {
  /** Dim the top glow when the workbench owns the screen. */
  dimmed?: boolean;
}

/**
 * Static DeepSeek Harness-style night sky: one soft cold glow behind the
 * hero, falling off into near-black. Deliberately no canvas, no grain and no
 * ambient animation, so the interface reads as a product rather than a demo.
 */
export function HarnessAtmosphere({ dimmed = false }: HarnessAtmosphereProps) {
  return (
    <div
      aria-hidden="true"
      className={`harness-atmosphere no-print pointer-events-none fixed inset-0 z-0 transition-opacity duration-500 ${
        dimmed ? 'opacity-55' : 'opacity-100'
      }`}
    />
  );
}
