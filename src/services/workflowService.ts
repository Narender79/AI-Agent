import type { Workflow, WorkflowStep } from "@/models/workflow";

export function getOrderedSteps(workflow: Workflow): WorkflowStep[] {
  return [...workflow.steps].sort((left, right) => left.position - right.position);
}