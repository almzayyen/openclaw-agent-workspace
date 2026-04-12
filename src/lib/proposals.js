function proposalFileName(opportunityId) {
  return `${opportunityId}.md`;
}

export function shouldCreateProposalDraft(category) {
  return category === "proposal" || category === "client_follow_up";
}

export function buildProposalDraft(opportunity, profile, operatingSystem) {
  const sections = operatingSystem.proposalSystem.proposalSections;

  const lines = [
    `# Proposal Draft: ${opportunity.sender}`,
    "",
    `Status: drafted`,
    `Opportunity ID: ${opportunity.id}`,
    `Source: ${opportunity.source}`,
    "",
    "## Opportunity Summary",
    opportunity.summary,
    ""
  ];

  for (const section of sections) {
    const heading = section
      .split("_")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");

    lines.push(`## ${heading}`);

    if (section === "recommended_approach") {
      lines.push(`Lead with ${profile.serviceOffers[0]} or ${profile.serviceOffers[1]} if the fit is strong.`);
    } else if (section === "pricing_approach") {
      lines.push(profile.pricingStyle);
    } else if (section === "next_step") {
      lines.push("Confirm interest, clarify any missing details, and move toward a call or scoped engagement.");
    } else {
      lines.push(`Draft ${heading.toLowerCase()} here.`);
    }

    lines.push("");
  }

  return {
    id: `${opportunity.id}-proposal`,
    opportunityId: opportunity.id,
    status: "drafted",
    title: `Proposal draft for ${opportunity.sender}`,
    fileName: proposalFileName(opportunity.id),
    content: lines.join("\n")
  };
}

export function upsertProposalRecords(existingRecords, nextRecords) {
  const existingById = new Map(existingRecords.map((record) => [record.id, record]));

  for (const record of nextRecords) {
    if (!existingById.has(record.id)) {
      existingById.set(record.id, record);
    }
  }

  return Array.from(existingById.values());
}
