import express from "express";
import { protect } from "../controllers/authController.js";
import {
  getAllTasks,
  createNewTask,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";

const router = express.Router();

router.use(protect);

router.get("/", getAllTasks);
router.post("/", createNewTask);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

export default router;
