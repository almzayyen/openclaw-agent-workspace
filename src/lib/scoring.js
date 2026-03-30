export function scoreOpportunity(entry, category, operatingSystem) {
  const message = entry.message.toLowerCase();
  let score = 0;

  if (category === "proposal" || category === "client_follow_up") {
    score += 35;
  }

  if (category === "job_application") {
    score += 25;
  }

  if (message.includes("founder") || message.includes("startup")) {
    score += 15;
  }

  if (message.includes("this week") || message.includes("next week")) {
    score += 10;
  }

  if (message.includes("proposal") || message.includes("mvp") || message.includes("scope")) {
    score += 15;
  }

  if (message.includes("fractional cto") || message.includes("technical advisor")) {
    score += 20;
  }

  const fitSignals = operatingSystem.opportunitySystem.rankUsing.length;
  score += Math.min(fitSignals, 10);

  if (score >= 70) {
    return { score, band: "A" };
  }

  if (score >= 45) {
    return { score, band: "B" };
  }

  return { score, band: "C" };
}
