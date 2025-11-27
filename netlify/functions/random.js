// netlify/functions/randoms.js
exports.handler = async function (event, context) {
  // Parse query params
  const qs = event.queryStringParameters || {};
  const count = Math.min(Math.max(parseInt(qs.count || "150", 10), 1), 10000); // clamp 1..10000
  const min = Math.min(Math.max(parseInt(qs.min || "200", 10), -9999999), 9999999);
  const max = Math.min(Math.max(parseInt(qs.max || "1500", 10), -9999999), 9999999);
  const format = (qs.format || "").toLowerCase(); // csv or json

  // validate min/max
  if (min > max) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "min must be <= max" }),
    };
  }

  // random helper
  function randInt(a, b) {
    return Math.floor(Math.random() * (b - a + 1)) + a;
  }

  const results = Array.from({ length: count }, (_, i) => {
    return {
      id: String(i + 1).padStart(3, "0"),
      rand_weight: randInt(min, max),
    };
  });

  const responsePayload = {
    count: results.length,
    timestamp: new Date().toISOString(),
    results,
  };

  if (format === "csv") {
    // Create CSV text
    const lines = ["id,rand_weight", ...results.map(r => `${r.id},${r.rand_weight}`)];
    const csv = lines.join("\n");
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Content-Disposition": `attachment; filename="randoms_${Date.now()}.csv"`,
      },
      body: csv,
    };
  }

  // Default: JSON
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
    body: JSON.stringify(responsePayload),
  };
};
