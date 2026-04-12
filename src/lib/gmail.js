const GMAIL_API_BASE = "https://gmail.googleapis.com/gmail/v1/users/me/messages";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";

function getHeaderValue(headers, name) {
  return headers.find((header) => header.name.toLowerCase() === name.toLowerCase())?.value ?? null;
}

async function exchangeRefreshToken() {
  const clientId = process.env.GMAIL_CLIENT_ID;
  const clientSecret = process.env.GMAIL_CLIENT_SECRET;
  const refreshToken = process.env.GMAIL_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token"
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Failed to exchange Gmail refresh token: ${response.status} ${body}`);
  }

  const json = await response.json();
  return json.access_token;
}

export async function resolveGmailAccessToken() {
  if (process.env.GMAIL_ACCESS_TOKEN) {
    return process.env.GMAIL_ACCESS_TOKEN;
  }

  const refreshed = await exchangeRefreshToken();

  if (refreshed) {
    return refreshed;
  }

  throw new Error(
    "Missing Gmail auth. Set GMAIL_ACCESS_TOKEN or GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, and GMAIL_REFRESH_TOKEN."
  );
}

async function gmailRequest(accessToken, url) {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Gmail API request failed: ${response.status} ${body}`);
  }

  return response.json();
}

export async function listGmailMessages(accessToken, { query, maxResults }) {
  const url = new URL(GMAIL_API_BASE);

  if (query) {
    url.searchParams.set("q", query);
  }

  if (maxResults) {
    url.searchParams.set("maxResults", String(maxResults));
  }

  return gmailRequest(accessToken, url);
}

export async function getGmailMessage(accessToken, messageId, metadataHeaders) {
  const url = new URL(`${GMAIL_API_BASE}/${messageId}`);
  url.searchParams.set("format", "metadata");

  for (const header of metadataHeaders) {
    url.searchParams.append("metadataHeaders", header);
  }

  return gmailRequest(accessToken, url);
}

export async function modifyGmailMessage(accessToken, messageId, body) {
  const response = await fetch(`${GMAIL_API_BASE}/${messageId}/modify`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to modify Gmail message: ${response.status} ${text}`);
  }

  return response.json();
}

export function normalizeGmailMessage(message) {
  const headers = message.payload?.headers ?? [];
  const from = getHeaderValue(headers, "From") ?? "Unknown Sender";
  const subject = getHeaderValue(headers, "Subject") ?? "(No subject)";
  const date = getHeaderValue(headers, "Date");
  const internalDate = message.internalDate ? new Date(Number(message.internalDate)).toISOString() : new Date().toISOString();

  return {
    source: "gmail",
    sender: from,
    message: `${subject}\n\n${message.snippet ?? ""}`.trim(),
    receivedAt: date ? new Date(date).toISOString() : internalDate,
    url: `https://mail.google.com/mail/u/0/#inbox/${message.id}`,
    metadata: {
      gmailMessageId: message.id,
      gmailThreadId: message.threadId,
      snippet: message.snippet ?? "",
      subject
    }
  };
}
