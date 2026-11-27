export const DIAGNOSTIC_STAGES = [
  "core.total",
  "core.prepare",
  "transport.acquire",
  "protocol.prepare",
  "protocol.send",
  "transport.execute",
  "protocol.parse",
  "response.firstChunk",
  "response.bodyConsume",
  "runtime.eventLoopLag",
] as const;

export type DiagnosticStage = (typeof DIAGNOSTIC_STAGES)[number] | (string & {});

export const DIAGNOSTIC_COUNTERS = [
  "requests.started",
  "requests.completed",
  "requests.failed",
  "transport.cacheHit",
  "transport.cacheMiss",
  "transport.pendingWait",
  "transport.resolveFailure",
  "response.bytesReceived",
  "response.chunksReceived",
] as const;

export type DiagnosticCounter = (typeof DIAGNOSTIC_COUNTERS)[number] | (string & {});

export interface PerformanceSink {
  recordDuration(stage: DiagnosticStage, durationMs: number): void;
  increment(counter: DiagnosticCounter, value?: number): void;
  setGauge(name: string, value: number): void;
}

export interface HistogramSnapshot {
  readonly sampleCount: number;
  readonly retainedSamples: number;
  readonly totalCount: number;
  readonly droppedSamples: number;
  readonly min: number;
  readonly max: number;
  readonly mean: number;
  readonly p50: number;
  readonly p90: number;
  readonly p95: number;
  readonly p99: number;
  readonly p999: number;
  readonly last: number;
}

export interface DiagnosticWarning {
  readonly stage: DiagnosticStage;
  readonly windowStartedAt: number;
  readonly windowEndedAt: number;
  readonly sampleCount: number;
  readonly currentP99Ms: number;
  readonly baselineP99Ms?: number;
  readonly thresholdP99Ms: number;
  readonly increasePercent?: number;
  readonly reason: "absolute-threshold" | "baseline-regression" | "absolute-and-baseline";
}

export interface DiagnosticsSnapshot {
  readonly startedAt: number;
  readonly capturedAt: number;
  readonly windowMs: number;
  readonly stages: Readonly<Record<string, HistogramSnapshot>>;
  readonly counters: Readonly<Record<string, number>>;
  readonly gauges: Readonly<Record<string, number>>;
  readonly warnings: readonly DiagnosticWarning[];
  readonly droppedSeries: number;
}

export interface DiagnosticsOptions {
  readonly windowMs?: number;
  readonly maxSamplesPerStage?: number;
  readonly minSamples?: number;
  readonly slowdownFactor?: number;
  readonly consecutiveSlowWindows?: number;
  readonly warningCooldownMs?: number;
  readonly thresholds?: Readonly<Partial<Record<DiagnosticStage, number>>>;
  readonly maxSeries?: number;
  readonly clock?: () => number;
  readonly onWarning?: (warning: DiagnosticWarning) => void;
}
