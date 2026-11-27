/**
 * URL-encodes a data object.
 * @param {Object} data 
 * @returns {string}
 */
export const encodeNetlifyData = (data) => {
  return Object.keys(data)
    .map(
      (key) => encodeURIComponent(key) + "=" + encodeURIComponent(data[key]),
    )
    .join("&");
};

/**
 * Submits form data to the Netlify contact serverless function first
 * (and falls back to Netlify Forms on deployed hosts if no email provider key is configured).
 * @param {string} formName
 * @param {Object} formFields
 * @returns {Promise<Object>}
 */
export const submitToNetlify = async (formName, formFields) => {
  const isLocalHost =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1");

  const submitFormEncoded = async () => {
    const res = await fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: encodeNetlifyData({ "form-name": formName, ...formFields }),
    });
    if (!res.ok) {
      throw new Error(`Form submission failed with HTTP ${res.status}.`);
    }
    return { ok: true, provider: "netlify-forms" };
  };

  if (formName !== "contact") {
    return submitFormEncoded();
  }

  const res = await fetch("/.netlify/functions/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      "form-name": formName,
      source: typeof window !== "undefined" ? window.location.pathname : "/",
      ...formFields,
    }),
  });

  const contentType = (res.headers.get("content-type") || "").toLowerCase();
  if (!contentType.includes("application/json")) {
    if (!isLocalHost && res.status === 404) {
      return submitFormEncoded();
    }
    throw new Error("Contact serverless endpoint returned an unexpected non-JSON response.");
  }

  const payload = await res.json();
  if (res.ok && payload?.ok) {
    return payload;
  }

  if (payload?.fallback === "netlify-forms" && !isLocalHost) {
    return submitFormEncoded();
  }

  throw new Error(payload?.error || `Contact submission failed with HTTP ${res.status}.`);
};
