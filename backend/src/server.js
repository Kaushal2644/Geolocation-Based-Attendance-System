const { env } = require("./config/env");
const { connectDb } = require("./config/db");
const { createApp } = require("./app");
const { seedInitialAdmin } = require("./services/SeedService");

async function main() {
  await connectDb(env.mongoUri);
  await seedInitialAdmin();

  const app = createApp();
  app.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`Backend listening on port ${env.port}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});

