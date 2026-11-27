const {
  DEFAULT_TO_EMAIL,
  jsonResponse,
  parseRequestBody,
  validateSubmission,
  sendContactNotification,
  archiveSubmission,
} = require("./lib/contactMailer.cjs");

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: jsonResponse(204, {}).headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return jsonResponse(405, {
      ok: false,
      error: "Method not allowed. Use POST.",
    });
  }

  let parsedBody;
  try {
    parsedBody = parseRequestBody(event);
  } catch (err) {
    return jsonResponse(400, { ok: false, error: err.message });
  }

  const validation = validateSubmission(parsedBody);
  if (validation.isSpam) {
    return jsonResponse(200, { ok: true, filtered: true });
  }
  if (!validation.valid) {
    return jsonResponse(400, { ok: false, error: validation.error });
  }

  try {
    const delivery = await sendContactNotification(validation.data);
    await archiveSubmission(validation.data, { status: "delivered", ...delivery });

    return jsonResponse(200, {
      ok: true,
      delivered: true,
      provider: delivery.provider,
      id: delivery.id,
      recipient: delivery.recipient,
      message: `Inquiry delivered to ${delivery.recipient}.`,
    });
  } catch (err) {
    const recipient = err.recipient || process.env.CONTACT_TO_EMAIL || DEFAULT_TO_EMAIL;
    if (err.code === "EMAIL_PROVIDER_NOT_CONFIGURED") {
      await archiveSubmission(validation.data, {
        status: "unconfigured",
        recipient,
      });
      return jsonResponse(503, {
        ok: false,
        code: "EMAIL_PROVIDER_NOT_CONFIGURED",
        fallback: "netlify-forms",
        recipient,
        error: err.message,
      });
    }

    console.error("Contact email delivery error:", err);
    return jsonResponse(502, {
      ok: false,
      code: "EMAIL_DELIVERY_FAILED",
      recipient,
      error: err.message || "Failed to send contact email.",
    });
  }
};
