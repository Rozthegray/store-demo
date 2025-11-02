const crypto = require("crypto");
const SECRET = "sk_test_53ec15c9140b353e0e9acf5bc1e7876b91141aac"; // 👈 your Paystack secret key
const body = JSON.stringify({
  event: "charge.success",
  data: { reference: "order_123" },
});
const signature = crypto.createHmac("sha512", SECRET).update(body).digest("hex");
console.log(signature);

