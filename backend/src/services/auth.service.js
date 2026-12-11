import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

export const toPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// Public registration always creates a "customer". Admins come from the seed script.
export const register = async ({ name, email, password }) => {
  if (!name || !email || !password) {
    throw new AppError("Name, email and password are required", 400);
  }
  if (String(password).length < 6) {
    throw new AppError("Password must be at least 6 characters", 400);
  }

  const exists = await User.findOne({ email: String(email).toLowerCase() });
  if (exists) throw new AppError("An account with this email already exists", 409);

  const hashed = await bcrypt.hash(String(password), 10);
  const user = await User.create({ name, email, password: hashed, role: "customer" });

  return { token: signToken(user), user: toPublicUser(user) };
};

export const login = async ({ email, password }) => {
  if (!email || !password) throw new AppError("Email and password are required", 400);

  const user = await User.findOne({ email: String(email).toLowerCase() }).select("+password");
  const ok = user && (await bcrypt.compare(String(password), user.password));
  if (!ok) throw new AppError("Invalid email or password", 401);

  return { token: signToken(user), user: toPublicUser(user) };
};
