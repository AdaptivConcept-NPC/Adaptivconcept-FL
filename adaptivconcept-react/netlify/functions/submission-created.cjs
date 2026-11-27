const {
  jsonResponse,
  validateSubmission,
  sendContactNotification,
  archiveSubmission,
} = require("./lib/contactMailer.cjs");

/**
 * Netlify Forms event-triggered function.
 * Runs automatically when Netlify processes a verified form submission posted to "/".
 */
exports.handler = async (event) => {
  let body;
  try {
    body = typeof event.body === "string" ? JSON.parse(event.body || "{}") : event.body || {};
  } catch (err) {
    return jsonResponse(400, { ok: false, error: `Invalid Netlify form payload: ${err.message}` });
  }

  const payload = body.payload || body;
  const formName = payload.form_name || payload.formName;

  if (formName && formName !== "contact") {
    return jsonResponse(200, { ok: true, ignored: true, formName });
  }

  const rawData = payload.data || payload.human_fields || {};
  const validation = validateSubmission({
    ...rawData,
    source: rawData.source || "netlify-forms",
  });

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
    });
  } catch (err) {
    if (err.code === "EMAIL_PROVIDER_NOT_CONFIGURED") {
      await archiveSubmission(validation.data, {
        status: "captured_without_provider",
        recipient: err.recipient,
      });
      return jsonResponse(200, {
        ok: true,
        delivered: false,
        code: "EMAIL_PROVIDER_NOT_CONFIGURED",
        recipient: err.recipient,
        message: err.message,
      });
    }

    console.error("submission-created delivery error:", err);
    return jsonResponse(502, {
      ok: false,
      code: "EMAIL_DELIVERY_FAILED",
      error: err.message,
    });
  }
};
