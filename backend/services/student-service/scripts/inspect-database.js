import "dotenv/config";

import { MongoClient } from "mongodb";

const { MONGODB_URI, DB_NAME } = process.env;

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is missing.");
}

if (!DB_NAME) {
  throw new Error("DB_NAME is missing.");
}

const client = new MongoClient(MONGODB_URI, {
  serverSelectionTimeoutMS: 10000,
});

try {
  await client.connect();

  const collections = await client
    .db(DB_NAME)
    .listCollections({}, { nameOnly: true })
    .toArray();

  const names = collections
    .map(({ name }) => name)
    .sort((left, right) => left.localeCompare(right));

  console.log(`Connected to MongoDB database: ${DB_NAME}`);
  console.log(`Existing collections (${names.length}):`);

  for (const name of names) {
    console.log(`- ${name}`);
  }
} finally {
  await client.close();
}
