import assert from "node:assert/strict";
import http from "node:http";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const contactFn = require("../netlify/functions/contact.cjs");
const submissionCreatedFn = require("../netlify/functions/submission-created.cjs");

function startMockProviderServer() {
  const capturedRequests = [];
  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const raw = Buffer.concat(chunks).toString("utf8");
    const body = raw ? JSON.parse(raw) : {};
    capturedRequests.push({
      method: req.method,
      url: req.url,
      headers: req.headers,
      body,
    });

    res.statusCode = req.url === "/v3/mail/send" ? 202 : 200;
    res.setHeader("Content-Type", "application/json");
    if (req.url === "/v3/mail/send") {
      res.setHeader("x-message-id", "sg-test-msg-001");
      res.end("");
      return;
    }
    res.end(JSON.stringify({ id: "resend_test_msg_001", ok: true }));
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        capturedRequests,
        close: () => new Promise((done) => server.close(done)),
      });
    });
  });
}

function clearProviderEnv() {
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_BASE;
  delete process.env.SENDGRID_API_KEY;
  delete process.env.SENDGRID_API_BASE;
  delete process.env.CONTACT_WEBHOOK_URL;
  delete process.env.CONTACT_TO_EMAIL;
  delete process.env.TO_EMAIL;
  delete process.env.CONTACT_FROM_EMAIL;
}

async function runTests() {
  const mock = await startMockProviderServer();
  const savedEnv = { ...process.env };

  try {
    // 1. CORS & method checks
    const preflight = await contactFn.handler({ httpMethod: "OPTIONS" });
    assert.equal(preflight.statusCode, 204);

    const getRes = await contactFn.handler({ httpMethod: "GET" });
    assert.equal(getRes.statusCode, 405);

    // 2. Validation checks
    const missingEmail = await contactFn.handler({
      httpMethod: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Thabang", email: "invalid-email", message: "Hi" }),
    });
    assert.equal(missingEmail.statusCode, 400);
    assert.match(JSON.parse(missingEmail.body).error, /valid email/i);

    // 3. Honeypot check
    const spamRes = await contactFn.handler({
      httpMethod: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Bot",
        email: "bot@example.com",
        message: "Buy things",
        "bot-field": "gotcha",
      }),
    });
    assert.equal(spamRes.statusCode, 200);
    assert.equal(JSON.parse(spamRes.body).filtered, true);
    assert.equal(mock.capturedRequests.length, 0);

    // 4. Unconfigured provider diagnostic targets thabang.mposula@outlook.com
    clearProviderEnv();
    const unconfigured = await contactFn.handler({
      httpMethod: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Recruiter",
        email: "recruiter@example.com",
        subject: "Architecture Inquiry",
        message: "Let's discuss a distributed system project.",
      }),
    });
    assert.equal(unconfigured.statusCode, 503);
    const unconfiguredBody = JSON.parse(unconfigured.body);
    assert.equal(unconfiguredBody.code, "EMAIL_PROVIDER_NOT_CONFIGURED");
    assert.equal(unconfiguredBody.recipient, "thabang.mposula@outlook.com");
    assert.equal(unconfiguredBody.fallback, "netlify-forms");

    // 5. Resend provider delivery test -> thabang.mposula@outlook.com
    clearProviderEnv();
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.RESEND_API_BASE = mock.baseUrl;

    const resendRes = await contactFn.handler({
      httpMethod: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Sarah Connor",
        email: "sarah@skynet-audit.dev",
        subject: "System Security Review",
        message: "Would like to engage AdaptivConcept on a cloud architecture review.",
      }),
    });
    assert.equal(resendRes.statusCode, 200);
    const resendJson = JSON.parse(resendRes.body);
    assert.equal(resendJson.ok, true);
    assert.equal(resendJson.provider, "resend");
    assert.equal(resendJson.recipient, "thabang.mposula@outlook.com");

    const resendReq = mock.capturedRequests.at(-1);
    assert.equal(resendReq.url, "/emails");
    assert.deepEqual(resendReq.body.to, ["thabang.mposula@outlook.com"]);
    assert.equal(resendReq.body.reply_to, "sarah@skynet-audit.dev");
    assert.match(resendReq.body.subject, /System Security Review/);
    assert.match(resendReq.body.html, /Sarah Connor/);

    // 6. SendGrid provider delivery test (URL-encoded Home form without subject)
    clearProviderEnv();
    process.env.SENDGRID_API_KEY = "SG.test_key";
    process.env.SENDGRID_API_BASE = mock.baseUrl;

    const sgRes = await contactFn.handler({
      httpMethod: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "name=Alex+Rivera&email=alex%40example.org&message=Need+a+React+architect.",
    });
    assert.equal(sgRes.statusCode, 200);
    assert.equal(JSON.parse(sgRes.body).provider, "sendgrid");
    const sgReq = mock.capturedRequests.at(-1);
    assert.equal(sgReq.url, "/v3/mail/send");
    assert.equal(sgReq.body.personalizations[0].to[0].email, "thabang.mposula@outlook.com");
    assert.match(sgReq.body.subject, /New Portfolio Inquiry from Alex Rivera/);

    // 7. Webhook provider delivery test via submission-created.cjs Netlify event
    clearProviderEnv();
    process.env.CONTACT_WEBHOOK_URL = `${mock.baseUrl}/webhook-outlook`;

    const eventRes = await submissionCreatedFn.handler({
      body: JSON.stringify({
        payload: {
          form_name: "contact",
          data: {
            name: "Jordan Lee",
            email: "jordan@enterprise.co.za",
            subject: "Power Platform Consultation",
            message: "Looking for Microsoft 365 & SharePoint architecture guidance.",
          },
        },
      }),
    });
    assert.equal(eventRes.statusCode, 200);
    const eventJson = JSON.parse(eventRes.body);
    assert.equal(eventJson.ok, true);
    assert.equal(eventJson.delivered, true);
    assert.equal(eventJson.provider, "webhook");
    assert.equal(eventJson.recipient, "thabang.mposula@outlook.com");

    const webhookReq = mock.capturedRequests.at(-1);
    assert.equal(webhookReq.url, "/webhook-outlook");
    assert.equal(webhookReq.body.to, "thabang.mposula@outlook.com");
    assert.equal(webhookReq.body.replyTo, "jordan@enterprise.co.za");

    // 8. submission-created.cjs ignores non-contact forms
    const ignoredRes = await submissionCreatedFn.handler({
      body: JSON.stringify({
        payload: {
          form_name: "newsletter",
          data: { email: "reader@example.com" },
        },
      }),
    });
    assert.equal(ignoredRes.statusCode, 200);
    assert.equal(JSON.parse(ignoredRes.body).ignored, true);

    // 9. Project Board Collaborate Card submission via Resend
    clearProviderEnv();
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.RESEND_API_BASE = mock.baseUrl;

    const collabRes = await contactFn.handler({
      httpMethod: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Maya Lin",
        contact: "+27 82 555 0199",
        email: "maya@studio.dev",
        subject: "Collaboration Request (React, LLM)",
        message: "Build an internal AI copilot for logistics ops.",
        referenceLinks: "https://github.com/example/logistics-spec",
        stackTags: "React, LLM",
        targetDate: "2026-12-15",
        source: "/projects (Collaborate Modal)",
      }),
    });
    assert.equal(collabRes.statusCode, 200);
    assert.equal(JSON.parse(collabRes.body).recipient, "thabang.mposula@outlook.com");
    const collabReq = mock.capturedRequests.at(-1);
    assert.deepEqual(collabReq.body.to, ["thabang.mposula@outlook.com"]);
    assert.equal(collabReq.body.reply_to, "maya@studio.dev");
    assert.match(collabReq.body.html, /Contact/);
    assert.match(collabReq.body.html, /\+27 82 555 0199/);
    assert.match(collabReq.body.html, /Reference Links/);
    assert.match(collabReq.body.html, /React, LLM/);
    assert.match(collabReq.body.text, /Contact: \+27 82 555 0199/);
    assert.match(collabReq.body.text, /Target Date: 2026-12-15/);

    console.log("ALL_CONTACT_FUNCTION_TESTS_PASSED (9/9 scenarios verified for thabang.mposula@outlook.com)");
  } finally {
    process.env = savedEnv;
    await mock.close();
  }
}

runTests().catch((err) => {
  console.error("CONTACT_FUNCTION_TEST_FAILED:", err);
  process.exit(1);
});
