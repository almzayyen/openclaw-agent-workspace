function buildTaskTitle(entry, category) {
  switch (category) {
    case "proposal":
      return `Prepare scoped proposal reply for ${entry.sender}`;
    case "client_follow_up":
      return `Reply and suggest scope call times to ${entry.sender}`;
    case "job_application":
      return `Prepare tailored application package for ${entry.sender}`;
    case "networking":
      return `Send lightweight networking reply to ${entry.sender}`;
    default:
      return `Review message from ${entry.sender}`;
  }
}

function buildTaskType(category) {
  switch (category) {
    case "proposal":
      return "proposal";
    case "client_follow_up":
      return "follow_up";
    case "job_application":
      return "apply";
    case "networking":
      return "network";
    default:
      return "review";
  }
}

function buildDueWindow(priorityBand) {
  switch (priorityBand) {
    case "A":
      return "today";
    case "B":
      return "next_2_days";
    default:
      return "this_week";
  }
}

export function buildDailyActionItem(entry, category, urgency, opportunityScore, plan) {
  return {
    title: buildTaskTitle(entry, category),
    priority: opportunityScore.band,
    score: opportunityScore.score,
    dueWindow: buildDueWindow(opportunityScore.band),
    type: buildTaskType(category),
    category,
    urgency,
    approvalRequired: plan.approvalRequired,
    source: entry.source,
    sender: entry.sender,
    summary: entry.message,
    nextAction: plan.nextAction,
    notes: plan.notes
  };
}

export function summarizeActionItems(actionItems) {
  const grouped = {
    today: actionItems.filter((item) => item.dueWindow === "today"),
    next_2_days: actionItems.filter((item) => item.dueWindow === "next_2_days"),
    this_week: actionItems.filter((item) => item.dueWindow === "this_week")
  };

  return grouped;
}
