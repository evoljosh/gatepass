// Run with: npm run seed  -> creates the admin account + a few sample events
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "./models/user.model.js";
import Event from "./models/event.model.js";

const days = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

await mongoose.connect(process.env.MONGO_URI);

const email = (process.env.ADMIN_EMAIL || "admin@gatepass.com").toLowerCase();
let admin = await User.findOne({ email });
if (!admin) {
  admin = await User.create({
    name: process.env.ADMIN_NAME || "GatePass Admin",
    email,
    password: await bcrypt.hash(process.env.ADMIN_PASSWORD || "Admin123!", 10),
    role: "admin",
  });
  console.log("Admin created:", email);
} else {
  console.log("Admin already exists:", email);
}

if ((await Event.countDocuments()) === 0) {
  const samples = [
    { title: "Banjul Beats Live", category: "Concert", venue: "Independence Stadium, Bakau", date: days(14), price: 500, totalTickets: 200, description: "A night of Afrobeats and hip-hop." },
    { title: "Atlantic Football Cup Final", category: "Sports", venue: "Box Bar Stadium", date: days(21), price: 150, totalTickets: 500, description: "The final of the season." },
    { title: "Tech Gambia Summit", category: "Conference", venue: "UTG Main Hall", date: days(30), price: 300, totalTickets: 150, description: "Developers, founders and students." },
    { title: "Kora & Culture Festival", category: "Festival", venue: "Kololi Beach", date: days(45), price: 250, totalTickets: 300, description: "Music, food and culture by the sea." },
  ];
  await Event.insertMany(samples.map((e) => ({ ...e, availableTickets: e.totalTickets, createdBy: admin._id })));
  console.log("Sample events created");
}

await mongoose.disconnect();
