import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  // Accounts made with Google have no password.
  password: String,
  googleId: { type: String, unique: true, sparse: true },
});

export default mongoose.model("User", userSchema);
