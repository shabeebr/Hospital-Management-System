import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongod = null;

export const dbConnection = async () => {
  // First try to connect to the Atlas URI from config
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "MERN_STACK_HOSPITAL_MANAGEMENT_SYSTEM",
      serverSelectionTimeoutMS: 5000, // fail fast if Atlas is unreachable
    });
    console.log("✅ Connected to MongoDB Atlas!");
  } catch (err) {
    console.log("⚠️  Atlas connection failed. Starting local in-memory MongoDB...");
    console.log("   Reason:", err.message);

    // Spin up an in-memory MongoDB server as fallback
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    await mongoose.connect(uri, {
      dbName: "MERN_STACK_HOSPITAL_MANAGEMENT_SYSTEM",
    });

    console.log("✅ Connected to local in-memory MongoDB (data resets on restart).");
    console.log("   URI:", uri);
  }
};