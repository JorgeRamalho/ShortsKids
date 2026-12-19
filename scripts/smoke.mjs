const base = "http://localhost:3000";

async function req(path, options = {}) {
  const response = await fetch(base + path, options);
  const text = await response.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: response.status, json, headers: response.headers };
}

const login = await req("/api/parent", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ pin: "2468" }),
});
console.log("LOGIN", login.status, login.json);
const cookie = login.headers.get("set-cookie")?.split(";")[0];
if (!cookie) {
  console.error("No session cookie");
  process.exit(1);
}
const auth = { Cookie: cookie, "Content-Type": "application/json" };

const lab = await req("/api/lab", { headers: auth });
console.log("LAB", lab.json.passed + "/" + lab.json.total);
for (const item of lab.json.cases || []) {
  console.log(
    `${item.passed ? "OK" : "FAIL"} | ${item.label} | expected ${item.expected} | got ${item.result.decision} | ${item.result.score}`,
  );
}

const review = await req("/api/review", { headers: auth });
console.log("REVIEW", review.json.review.length, "REJECTED", review.json.rejected.length);
for (const video of review.json.review.slice(0, 15)) {
  console.log("REVIEW |", video.score, video.title);
}

const analyze = await req("/api/analyze", {
  method: "POST",
  headers: auth,
  body: JSON.stringify({ url: "https://www.youtube.com/shorts/4jkN4mLvoOM" }),
});
console.log("ANALYZE", analyze.status, analyze.json.video?.decision, analyze.json.video?.title);

const scan = await req("/api/scan", { method: "POST", headers: auth });
console.log("SCAN", scan.status, scan.json.result || scan.json);

const feed = await req("/api/feed");
console.log("FEED", feed.json.videos.length);
