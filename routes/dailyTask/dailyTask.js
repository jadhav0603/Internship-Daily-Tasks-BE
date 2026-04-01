const express = require("express");
const router = express.Router();

const { addTask, getTasks, deleteTask } = require("../../controllers/dailyTask/dailyTask");


router.post("/addTask", addTask);
router.get("/getTasks", getTasks);
router.delete("/deleteTask/:id", deleteTask)


module.exports = router;