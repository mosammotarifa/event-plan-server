const { MongoClient, ServerApiVersion } = require("mongodb");

const DB_NAME = "event-plan";

let client;
let db;

/**
 * Connects to MongoDB using MONGODB_URI and caches the database handle.
 * @returns {Promise<import("mongodb").Db>}
 */
const connectDB = async () => {
  if (db) {
    return db;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment variables.");
  }

  client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
  });

  await client.connect();
  db = client.db(DB_NAME);
  await client.db("admin").command({ ping: 1 });
  console.log("Pinged your deployment. Connected to MongoDB.");

  return db;
};

/**
 * Returns the initialized MongoDB database instance.
 * @returns {import("mongodb").Db}
 */
const getDb = () => {
  if (!db) {
    throw new Error("Database not initialized. Call connectDB() first.");
  }
  return db;
};

/**
 * Returns a MongoDB collection from the connected database.
 * @param {string} name
 * @returns {import("mongodb").Collection}
 */
const getCollection = (name) => getDb().collection(name);

module.exports = {
  connectDB,
  getDb,
  getCollection,
};
