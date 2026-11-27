const { getStore } = require("@netlify/blobs");

const DEFAULT_TO_EMAIL = "thabang.mposula@outlook.com";
const DEFAULT_FROM_EMAIL = "AdaptivConcept Portfolio <onboarding@resend.dev>";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify(payload),
  };
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseRequestBody(event) {
  const rawBody = event?.isBase64Encoded
    ? Buffer.from(event.body || "", "base64").toString("utf8")
    : event?.body || "";

  if (!rawBody) return {};

  const headers = event?.headers || {};
  const contentType = String(
    headers["content-type"] || headers["Content-Type"] || ""
  ).toLowerCase();

  if (contentType.includes("application/x-www-form-urlencoded")) {
    return Object.fromEntries(new URLSearchParams(rawBody));
  }

  try {
    return JSON.parse(rawBody);
  } catch {
    if (rawBody.includes("=")) {
      return Object.fromEntries(new URLSearchParams(rawBody));
    }
    throw new Error("Invalid request body format.");
  }
}

function normalizeText(value, maxLength) {
  return String(value ?? "")
    .trim()
    .slice(0, maxLength);
}

function validateSubmission(rawFields = {}) {
  const botField = normalizeText(rawFields["bot-field"] || rawFields.botField, 200);
  if (botField) {
    return { isSpam: true, valid: true, data: null };
  }

  const name = normalizeText(rawFields.name, 160);
  const contact = normalizeText(rawFields.contact || rawFields.phone, 120);
  const email = normalizeText(rawFields.email, 254);
  const subject = normalizeText(rawFields.subject, 240);
  const message = normalizeText(rawFields.message || rawFields.concept, 5000);
  const referenceLinks = normalizeText(rawFields.referenceLinks, 500);
  const stackTags = normalizeText(rawFields.stackTags, 240);
  const targetDate = normalizeText(rawFields.targetDate, 40);
  const source = normalizeText(rawFields.source || "portfolio", 80);

  if (!name) {
    return { isSpam: false, valid: false, error: "Name is required." };
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    return { isSpam: false, valid: false, error: "A valid email address is required." };
  }
  if (!message) {
    return { isSpam: false, valid: false, error: "Message is required." };
  }

  return {
    isSpam: false,
    valid: true,
    data: {
      name,
      contact,
      email,
      subject: subject || `New Portfolio Inquiry from ${name}`,
      message,
      referenceLinks,
      stackTags,
      targetDate,
      source,
      submittedAt: new Date().toISOString(),
    },
  };
}

function buildEmailContent(submission) {
  const emailSubject = `[AdaptivConcept] ${submission.subject}`;
  const optionalLines = [
    submission.contact ? `Contact: ${submission.contact}` : null,
    submission.referenceLinks ? `Reference Links: ${submission.referenceLinks}` : null,
    submission.stackTags ? `Stack Tags: ${submission.stackTags}` : null,
    submission.targetDate ? `Target Date: ${submission.targetDate}` : null,
  ].filter(Boolean);

  const text = [
    `New contact form submission from ${submission.name} <${submission.email}>`,
    `Subject: ${submission.subject}`,
    `Source: ${submission.source}`,
    `Submitted At: ${submission.submittedAt}`,
    ...optionalLines,
    "",
    "Message:",
    submission.message,
  ].join("\n");

  const extraRows = [
    submission.contact
      ? `<tr><td style="padding: 8px 12px; background: #f3f4f6; font-weight: bold;">Contact</td><td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(submission.contact)}</td></tr>`
      : "",
    submission.referenceLinks
      ? `<tr><td style="padding: 8px 12px; background: #f3f4f6; font-weight: bold;">Reference Links</td><td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(submission.referenceLinks)}</td></tr>`
      : "",
    submission.stackTags
      ? `<tr><td style="padding: 8px 12px; background: #f3f4f6; font-weight: bold;">Stack Tags</td><td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(submission.stackTags)}</td></tr>`
      : "",
    submission.targetDate
      ? `<tr><td style="padding: 8px 12px; background: #f3f4f6; font-weight: bold;">Target Date</td><td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(submission.targetDate)}</td></tr>`
      : "",
  ]
    .filter(Boolean)
    .join("\n        ");

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #111827; line-height: 1.6;">
      <h2 style="color: #ea580c; margin-bottom: 16px;">New Portfolio Communication</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <tr>
          <td style="padding: 8px 12px; background: #f3f4f6; font-weight: bold; width: 130px;">From</td>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(submission.name)} &lt;${escapeHtml(submission.email)}&gt;</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; background: #f3f4f6; font-weight: bold;">Subject</td>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(submission.subject)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; background: #f3f4f6; font-weight: bold;">Source</td>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(submission.source)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; background: #f3f4f6; font-weight: bold;">Submitted</td>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(submission.submittedAt)}</td>
        </tr>
        ${extraRows}
      </table>
      <div style="padding: 16px; background: #f9fafb; border-left: 4px solid #ea580c; white-space: pre-wrap;">${escapeHtml(submission.message)}</div>
    </div>
  `.trim();

  return { subject: emailSubject, text, html };
}

async function sendViaResend({ apiKey, apiBase, from, to, replyTo, content }) {
  const endpoint = `${(apiBase || "https://api.resend.com").replace(/\/+$/, "")}/emails`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: replyTo,
      subject: content.subject,
      text: content.text,
      html: content.html,
    }),
  });

  const bodyText = await res.text();
  let parsed = {};
  try {
    parsed = bodyText ? JSON.parse(bodyText) : {};
  } catch {
    parsed = { raw: bodyText };
  }

  if (!res.ok) {
    throw new Error(parsed.message || parsed.error || `Resend responded with ${res.status}`);
  }

  return { provider: "resend", id: parsed.id || null, recipient: to };
}

async function sendViaSendGrid({ apiKey, apiBase, from, to, replyTo, content }) {
  const endpoint = `${(apiBase || "https://api.sendgrid.com").replace(/\/+$/, "")}/v3/mail/send`;
  const match = from.match(/^(.*)<([^>]+)>$/);
  const fromObj = match
    ? { name: match[1].trim(), email: match[2].trim() }
    : { email: from.trim() };

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: fromObj,
      reply_to: { email: replyTo },
      subject: content.subject,
      content: [
        { type: "text/plain", value: content.text },
        { type: "text/html", value: content.html },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`SendGrid responded with ${res.status}: ${errText}`);
  }

  return {
    provider: "sendgrid",
    id: res.headers.get("x-message-id") || null,
    recipient: to,
  };
}

async function sendViaWebhook({ webhookUrl, to, content, submission }) {
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      to,
      replyTo: submission.email,
      subject: content.subject,
      text: content.text,
      html: content.html,
      submission,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Webhook responded with ${res.status}: ${errText}`);
  }

  return { provider: "webhook", id: null, recipient: to };
}

async function sendContactNotification(submission, env = process.env) {
  const to = (env.CONTACT_TO_EMAIL || env.TO_EMAIL || DEFAULT_TO_EMAIL).trim();
  const from = (env.CONTACT_FROM_EMAIL || DEFAULT_FROM_EMAIL).trim();
  const content = buildEmailContent(submission);

  if (env.RESEND_API_KEY) {
    return sendViaResend({
      apiKey: env.RESEND_API_KEY,
      apiBase: env.RESEND_API_BASE,
      from,
      to,
      replyTo: submission.email,
      content,
    });
  }

  if (env.SENDGRID_API_KEY) {
    return sendViaSendGrid({
      apiKey: env.SENDGRID_API_KEY,
      apiBase: env.SENDGRID_API_BASE,
      from,
      to,
      replyTo: submission.email,
      content,
    });
  }

  if (env.CONTACT_WEBHOOK_URL) {
    return sendViaWebhook({
      webhookUrl: env.CONTACT_WEBHOOK_URL,
      to,
      content,
      submission,
    });
  }

  const err = new Error(
    `No email provider configured. Set RESEND_API_KEY, SENDGRID_API_KEY, or CONTACT_WEBHOOK_URL in Netlify environment variables to deliver mail to ${to}.`
  );
  err.code = "EMAIL_PROVIDER_NOT_CONFIGURED";
  err.recipient = to;
  throw err;
}

async function archiveSubmission(submission, deliveryResult) {
  if (!process.env.NETLIFY_BLOBS_CONTEXT) {
    return false;
  }
  try {
    const store = getStore("contact_submissions");
    const key = `${submission.submittedAt.replace(/[:.]/g, "-")}_${Math.random()
      .toString(36)
      .slice(2, 8)}`;
    await store.setJSON(key, {
      ...submission,
      delivery: deliveryResult,
    });
    return true;
  } catch (err) {
    console.warn("Unable to archive contact submission to Netlify Blobs:", err.message);
    return false;
  }
}

module.exports = {
  DEFAULT_TO_EMAIL,
  CORS_HEADERS,
  jsonResponse,
  parseRequestBody,
  validateSubmission,
  buildEmailContent,
  sendContactNotification,
  archiveSubmission,
};
