import express from "express";
import { deleteAppointment, getAllAppointments, postAppointment, updateAppointmentStatus, getDoctorAppointments, getPatientAppointments } from "../controller/appointmentController.js";
import {
    isAdminAuthenticated,
    isPatientAuthenticated,
    isDoctorAuthenticated,
    isAdminOrDoctorAuthenticated,
  } from "../middlewares/auth.js";


const router = express.Router();

router.post("/post", isPatientAuthenticated, postAppointment);
router.get("/getall", isAdminAuthenticated, getAllAppointments);
router.get("/doctor/appointments", isDoctorAuthenticated, getDoctorAppointments);
router.get("/patient/me", isPatientAuthenticated, getPatientAppointments);
router.put("/update/:id", isAdminOrDoctorAuthenticated, updateAppointmentStatus);
router.delete("/delete/:id", isAdminAuthenticated, deleteAppointment);


export default router;