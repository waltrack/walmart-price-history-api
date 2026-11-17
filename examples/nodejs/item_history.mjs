// Price History of Any Item ID – Node.js example (Node 18+, ES module)
// Usage: WALTRACK_API_KEY=your-key node item_history.mjs

const headers = { Authorization: `Bearer ${process.env.WALTRACK_API_KEY}`, "Content-Type": "application/json" };

const params = new URLSearchParams({
  "item_id": "17835006350",
  "marketplace": "com",
  "days": "90",
});
const response = await fetch(`https://www.waltrack.dev/api/v1/history?${params}`, { headers });
if (!response.ok) {
  console.error(`HTTP ${response.status}: ${await response.text()}`);
  process.exit(1);
}

console.log(JSON.stringify(await response.json(), null, 2));
