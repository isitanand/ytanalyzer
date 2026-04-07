require("dotenv").config({ path: ".env.local" });
const { ingestYoutubeData } = require("./src/app/actions");

async function main() {
  console.log("Triggering ingestion...");
  const res = await ingestYoutubeData("https://www.youtube.com/watch?v=mBHRPeg8zPU");
  console.log("Result:", res);
}

main().catch(console.error);
