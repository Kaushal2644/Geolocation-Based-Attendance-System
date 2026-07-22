const mongoose = require("mongoose");
const { env } = require("../config/env");

async function run() {
  await mongoose.connect(env.mongoUri);
  const collection = mongoose.connection.db.collection("attendances");

  const indexes = await collection.indexes();
  const oldIndex = indexes.find((idx) => idx.name === "userId_1_date_1");
  if (oldIndex) {
    await collection.dropIndex("userId_1_date_1");
    // eslint-disable-next-line no-console
    console.log("Dropped old index: userId_1_date_1");
  } else {
    // eslint-disable-next-line no-console
    console.log("Old index not found: userId_1_date_1");
  }

  await collection.createIndex(
    { userId: 1, date: 1, subjectId: 1, period: 1 },
    { unique: true, name: "userId_1_date_1_subjectId_1_period_1" }
  );
  // eslint-disable-next-line no-console
  console.log("Created new unique index: userId_1_date_1_subjectId_1_period_1");
}

run()
  .then(async () => {
    await mongoose.disconnect();
  })
  .catch(async (err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    await mongoose.disconnect();
    process.exit(1);
  });
