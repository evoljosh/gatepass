import "dotenv/config";
import mongoose from "mongoose";
try {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  console.log("CONNECTED");
} catch (e) {
  console.log("MESSAGE:", e.message);
  if (e.reason?.servers) for (const [h, s] of e.reason.servers) console.log(h, "->", s.error?.message ?? s.type);
}
process.exit();