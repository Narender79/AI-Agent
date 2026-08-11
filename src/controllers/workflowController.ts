import { getOrderedSteps } from "@/services/workflowService";
import type { Workflow } from "@/models/workflow";

export function summarizeWorkflow(workflow: Workflow): string {
  const steps = getOrderedSteps(workflow);
  return `${workflow.name} (${steps.length} steps)`;
}