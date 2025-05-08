import crypto from "node:crypto";

function verifyHdfcWebhook(req, res, next) {
  try {
    const authHeader = req.headers["authorization"];
    // console.log('authHeader: ', authHeader);
    const signature =
      req.headers["x-verify"] ||
      req.headers["x-signature"] ||
      req.headers["x-hmac-signature"];

    // ✅ Case 1: Basic Auth (UAT)
    if (authHeader && authHeader.startsWith("Basic ")) {
      const base64Credentials = authHeader.split(" ")[1];
      const decoded = Buffer.from(base64Credentials, "base64").toString("utf8");
      const [merchantId, password] = decoded.split(":");

      
      if (
        merchantId === process.env.HDFC_MERCHANT_ID &&
        password === process.env.HDFC_WEBHOOK_PASSWORD
      ) {
        console.log("✅ Webhook verified using Basic Auth");
        return next();
      } else {
        return res.status(401).json({ error: "Unauthorized (Basic Auth failed)" });
      }
    }

    // ✅ Case 2: HMAC (Production)
    if (signature) {
      const payload = JSON.stringify(req.body); 
      const expectedSignature = crypto
        .createHmac("sha256", process.env.HDFC_SECRET_KEY)
        .update(payload)
        .digest("hex");

      if (expectedSignature === signature) {
        console.log("✅ Webhook verified using HMAC");
        return next();
      } else {
        console.log("❌ HMAC verification failed");
        return res.status(401).json({ error: "Invalid HMAC signature" });
      }
    }

    return res.status(401).json({ error: "No verification header provided" });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
}

export default verifyHdfcWebhook;
