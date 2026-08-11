import type { StepType } from "@/models/workflow";

export type RunStatus = "queued" | "running" | "paused" | "succeeded" | "failed" | "cancelled";

export type StepRunStatus = "pending" | "running" | "paused" | "succeeded" | "failed" | "skipped";

export interface ExecutionStep {
  id: string;
  type: StepType;
  config: Record<string, unknown>;
}

export interface ExecutionWorkflow {
  id: string;
  steps: ExecutionStep[];
}

export interface ExecutionStepResult {
  stepId: string;
  status: StepRunStatus;
  output: Record<string, unknown>;
  error?: string;
  attemptCount: number;
}

export interface ExecutionResult {
  status: RunStatus;
  stepResults: ExecutionStepResult[];
  pausedStepId?: string;
}