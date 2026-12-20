import "dotenv/config";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { errorHandler, notFound } from "./middleware/errors.js";
import postRoutes from "./routes/posts.js";
import userRoutes from "./routes/user.js";

const { CONNECTION_URL, SECRET_KEY, PORT = 5000 } = process.env;

if (!CONNECTION_URL || !SECRET_KEY) {
  console.error("Set CONNECTION_URL and SECRET_KEY, see .env.example.");
  process.exit(1);
}

const app = express();

// The host's proxy passes on the visitor's address, which rate limits need.
app.set("trust proxy", 1);
app.use(cors());

app.use("/user", userRoutes);
app.use("/posts", postRoutes);
app.use(notFound);
app.use(errorHandler);

try {
  await mongoose.connect(CONNECTION_URL);
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
} catch (error) {
  console.error(`Can't connect to the database: ${error.message}`);
  process.exit(1);
}
