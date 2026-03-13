import express from "express";
import mongoose from "mongoose";
import { config } from "dotenv";
import TaskRoutes from "./routes/taskRoutes.js";
import UserRoutes from "./routes/userRoutes.js";

config();

const app = express();

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.DATABASE_URI;

app.use(express.json());

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("Database connected"))
  .catch((err) =>
    console.log(`There was an error while connecting to the database: ${err}`),
  );

// tasks routes
app.use("/tasks", TaskRoutes);

//user routes
app.use("/user", UserRoutes);

//server listening
app.listen(PORT, () => console.log(`Server listening on port: ${PORT}`));
