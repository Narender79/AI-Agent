import type {
  ExecutionResult,
  ExecutionStep,
  ExecutionStepResult,
  ExecutionWorkflow,
} from "@/models/execution";

export interface WorkflowStepHandlers {
  llmCall: (step: ExecutionStep, previousOutput: Record<string, unknown>) => Promise<Record<string, unknown>>;
  httpRequest: (step: ExecutionStep, previousOutput: Record<string, unknown>) => Promise<Record<string, unknown>>;
  dbWrite: (step: ExecutionStep, previousOutput: Record<string, unknown>) => Promise<Record<string, unknown>>;
  notify: (step: ExecutionStep, previousOutput: Record<string, unknown>) => Promise<Record<string, unknown>>;
}

function pickBranchStep(step: ExecutionStep, previousOutput: Record<string, unknown>): boolean {
  const expected = step.config["equals"];
  if (typeof expected === "undefined") {
    return true;
  }

  return previousOutput["result"] === expected;
}

async function runWithRetry(
  handler: () => Promise<Record<string, unknown>>,
): Promise<{ output: Record<string, unknown>; attempts: number }> {
  let attempts = 0;
  let lastError: unknown;

  while (attempts < 2) {
    attempts += 1;
    try {
      return { output: await handler(), attempts };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Step failed after retry");
}

export async function executeWorkflow(
  workflow: ExecutionWorkflow,
  handlers: WorkflowStepHandlers,
): Promise<ExecutionResult> {
  const stepResults: ExecutionStepResult[] = [];
  let previousOutput: Record<string, unknown> = {};

  for (const step of workflow.steps) {
    if (step.type === "approval_gate") {
      stepResults.push({
        stepId: step.id,
        status: "paused",
        output: previousOutput,
        attemptCount: 0,
      });

      return {
        status: "paused",
        stepResults,
        pausedStepId: step.id,
      };
    }

    if (step.type === "conditional_branch" && !pickBranchStep(step, previousOutput)) {
      stepResults.push({
        stepId: step.id,
        status: "skipped",
        output: previousOutput,
        attemptCount: 0,
      });
      continue;
    }

    const executor =
      step.type === "llm_call"
        ? handlers.llmCall
        : step.type === "http_request"
          ? handlers.httpRequest
          : step.type === "db_write"
            ? handlers.dbWrite
            : handlers.notify;

    const { output, attempts } = await runWithRetry(() => executor(step, previousOutput));
    previousOutput = output;
    stepResults.push({
      stepId: step.id,
      status: "succeeded",
      output,
      attemptCount: attempts,
    });
  }

  return {
    status: "succeeded",
    stepResults,
  };
}