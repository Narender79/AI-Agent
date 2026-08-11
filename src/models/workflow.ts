export type StepType =
  | "llm_call"
  | "http_request"
  | "db_write"
  | "notify"
  | "conditional_branch"
  | "approval_gate";

export type TriggerType = "manual" | "webhook" | "scheduled" | "database_event";

export interface WorkflowStep {
  id: string;
  workflowId: string;
  type: StepType;
  position: number;
  config: Record<string, unknown>;
}

export interface Workflow {
  id: string;
  orgId: string;
  name: string;
  steps: WorkflowStep[];
}