import Task from "../models/Task.js";
import AsyncWrapper from "../middleware/AsyncWrapper.js";

// get all tasks
export const getAllTasks = AsyncWrapper(async (req, res, next) => {
  const allTasks = await Task.find();

  const tasks = await allTasks.filter(
    (task) => task.owner.toString() === req.user._id.toString(),
  );

  //send all tasks
  res.status(200).json(tasks);

  // get the ip address of the user
  const ip = req.ip;

  //log what the user did in this case they checked the content
  console.log(`${ip} checked the content of our dataset`);
});

export const createNewTask = AsyncWrapper(async (req, res, next) => {
  const tasks = await Task.create({
    ...req.body,
    owner: req.user._id,
  });

  // request for the user's ip address
  const ip = req.ip;

  // log that the data was added upon successful entry
  console.log(`${ip} added data to our dataset`);

  // send the newTask back
  res.status(201).json(tasks);
});

export const updateTask = AsyncWrapper(async (req, res, next) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  const ip = req.ip;

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    return next(error);
  }

  res.status(202).json(task);
  console.log(`${ip} updated the data with the id of ${req.body.id}`);
});

export const deleteTask = AsyncWrapper(async (req, res, next) => {
  const task = await Task.findByIdAndDelete(req.params.id);

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    return next(error);
  }

  res.status(202).json({ messae: "Successfully deleted", deleteTask: task });
});
