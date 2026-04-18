import express from "express";

import cors from "cors";
import "dotenv/config";
import connectDB from "./config/mongodb.js";
import userRouter from "./routes/userRoutes.js";
import imageRouter from "./routes/imageRoutes.js";
import emailRoutes from "./routes/emailRoutes.js";

const PORT = process.env.PORT || 4000;
const app = express();
app.use(cors());
app.use(express.json());
await connectDB();
app.use("/api/user", userRouter);
app.use("/api/image", imageRouter);
app.get("/", (req, res) => {
  return res.send("API Working!");
});
app.use("/api/email",emailRoutes);

app.listen(PORT, () => console.log("Server learning on Port " + PORT));
