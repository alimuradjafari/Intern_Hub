import "dotenv/config";

import { MongoClient } from "mongodb";

const { MONGODB_URI, DB_NAME } = process.env;

if (!MONGODB_URI || !DB_NAME) {
  throw new Error("MONGODB_URI and DB_NAME are required.");
}

const requested = process.argv.slice(2);

if (!requested.length) {
  throw new Error(
    "Pass one or more collection names to inspect.",
  );
}

const client = new MongoClient(MONGODB_URI, {
  serverSelectionTimeoutMS: 10000,
});

try {
  await client.connect();

  const database = client.db(DB_NAME);
  const existing = new Set(
    (
      await database
        .listCollections({}, { nameOnly: true })
        .toArray()
    ).map(({ name }) => name),
  );

  for (const name of requested) {
    if (!existing.has(name)) {
      console.log(`\n${name}: collection not found`);
      continue;
    }

    const collection = database.collection(name);
    const [count, samples, indexes] = await Promise.all([
      collection.estimatedDocumentCount(),
      collection.find({}).limit(25).toArray(),
      collection.indexes(),
    ]);

    const fields = new Map();

    for (const document of samples) {
      for (const [field, value] of Object.entries(document)) {
        const type =
          value === null
            ? "null"
            : Array.isArray(value)
              ? "array"
              : value?._bsontype ?? typeof value;

        const types = fields.get(field) ?? new Set();
        types.add(type);
        fields.set(field, types);
      }
    }

    console.log(`\n${name}: ${count} document(s)`);
    console.log("Fields (names and BSON types only):");

    for (const [field, types] of [...fields].sort()) {
      console.log(`- ${field}: ${[...types].sort().join(" | ")}`);
    }

    console.log("Indexes:");

    for (const index of indexes) {
      console.log(
        `- ${index.name}: ${JSON.stringify(index.key)}` +
          (index.unique ? " unique" : ""),
      );
    }
  }
} finally {
  await client.close();
}
