import express from "express";
import { getChatHistory } from "../controller/chatController.js";
import { isPatientOrDoctorAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.get("/:appointmentId", isPatientOrDoctorAuthenticated, getChatHistory);

export default router;
