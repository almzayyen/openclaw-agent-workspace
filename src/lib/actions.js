function buildProposalAction(entry, profile) {
  return {
    category: "proposal",
    nextAction: "Draft a scoped reply and prepare a proposal outline.",
    approvalRequired: true,
    notes: [
      `Use a ${profile.proposalTone.replace(/\.$/, "").toLowerCase()} tone.`,
      "Extract deliverables, timeline, and budget hints.",
      "If scope is vague, ask 3 clarifying questions before pricing."
    ],
    draftStarter: `Hi ${entry.sender}, thanks for reaching out. I can help with this. To put together a strong proposal, I want to confirm the goals, expected deliverables, and target timeline first.`
  };
}

function buildJobAction(entry, profile) {
  return {
    category: "job_application",
    nextAction: "Create an application checklist and tailor positioning to the role.",
    approvalRequired: true,
    notes: [
      `Use a ${profile.applicationTone.replace(/\.$/, "").toLowerCase()} tone.`,
      "Highlight the most relevant portfolio examples.",
      "Draft tailored resume bullets and a short outreach note."
    ],
    draftStarter: `This role looks aligned with your target positions. Start by matching the job requirements to your strongest portfolio highlights and prepare a concise application package.`
  };
}

function buildFollowUpAction() {
  return {
    category: "client_follow_up",
    nextAction: "Prepare a short reply and suggest 2 time slots for a scope call.",
    approvalRequired: true,
    notes: [
      "Acknowledge prior context briefly.",
      "Keep the reply warm and easy to say yes to.",
      "Log a reminder if the call is not confirmed."
    ],
    draftStarter: "Happy to continue the conversation. I am available for a short scope call next week and can share a suggested approach after that."
  };
}

function buildNetworkingAction() {
  return {
    category: "networking",
    nextAction: "Reply briefly and keep the relationship warm.",
    approvalRequired: true,
    notes: [
      "Answer the question directly.",
      "Do not over-invest unless it can convert into an opportunity."
    ],
    draftStarter: "Thanks, I appreciate that. Happy to share the stack and approach I used."
  };
}

function buildFallbackAction() {
  return {
    category: "ignore",
    nextAction: "No action needed.",
    approvalRequired: false,
    notes: [
      "Keep this visible for review, but do not prioritize it."
    ],
    draftStarter: ""
  };
}

export function buildActionPlan(entry, category, profile) {
  switch (category) {
    case "proposal":
      return buildProposalAction(entry, profile);
    case "job_application":
      return buildJobAction(entry, profile);
    case "client_follow_up":
      return buildFollowUpAction();
    case "networking":
      return buildNetworkingAction();
    default:
      return buildFallbackAction();
  }
}
