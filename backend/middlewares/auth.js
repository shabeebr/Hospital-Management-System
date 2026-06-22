import { User } from "../models/userSchema.js";
import { catchAsyncErrors } from "./catchAsyncError.js";
import ErrorHandler from "./errorMiddlewares.js";
import jwt from "jsonwebtoken";

// Middleware to authenticate dashboard users
export const isAdminAuthenticated = catchAsyncErrors(
  async (req, res, next) => {
    // If no Admins exist in the database, allow registering the first Admin
    const adminCount = await User.countDocuments({ role: "Admin" });
    if (adminCount === 0) {
      return next();
    }

    const token = req.cookies.adminToken;
    if (!token) {
      return next(
        new ErrorHandler("Admin is not authenticated!", 400)
      );
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.user = await User.findById(decoded.id);
    if (req.user.role !== "Admin") {
      return next(
        new ErrorHandler(`${req.user.role} not authorized for this resource!`, 403)
      );
    }
    next();
  }
);

// Middleware to authenticate frontend users
export const isPatientAuthenticated = catchAsyncErrors(
  async (req, res, next) => {
    const token = req.cookies.patientToken;
    if (!token) {
      return next(new ErrorHandler("Patient is not authenticated!", 400));
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.user = await User.findById(decoded.id);
    if (req.user.role !== "Patient") {
      return next(
        new ErrorHandler(`${req.user.role} not authorized for this resource!`, 403)
      );
    }
    next();
  }
);

// Middleware to authenticate doctor dashboard users
export const isDoctorAuthenticated = catchAsyncErrors(
  async (req, res, next) => {
    const token = req.cookies.doctorToken;
    if (!token) {
      return next(new ErrorHandler("Doctor is not authenticated!", 400));
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.user = await User.findById(decoded.id);
    if (req.user.role !== "Doctor") {
      return next(
        new ErrorHandler(`${req.user.role} not authorized for this resource!`, 403)
      );
    }
    next();
  }
);

// Middleware to authenticate either admin or doctor
export const isAdminOrDoctorAuthenticated = catchAsyncErrors(
  async (req, res, next) => {
    const adminToken = req.cookies.adminToken;
    const doctorToken = req.cookies.doctorToken;
    const token = adminToken || doctorToken;
    if (!token) {
      return next(new ErrorHandler("Dashboard user is not authenticated!", 400));
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.user = await User.findById(decoded.id);
    if (req.user.role !== "Admin" && req.user.role !== "Doctor") {
      return next(
        new ErrorHandler(`${req.user.role} not authorized for this resource!`, 403)
      );
    }
    next();
  }
);

export const isAuthorized = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(
          `${req.user.role} not allowed to access this resource!`
        )
      );
    }
    next();
  };
};

export const isPatientOrDoctorAuthenticated = catchAsyncErrors(
  async (req, res, next) => {
    const patientToken = req.cookies.patientToken;
    const doctorToken = req.cookies.doctorToken;

    if (!patientToken && !doctorToken) {
      return next(new ErrorHandler("User is not authenticated!", 400));
    }

    let token = patientToken || doctorToken;
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
      req.user = await User.findById(decoded.id);

      if (req.user.role !== "Patient" && req.user.role !== "Doctor") {
        return next(
          new ErrorHandler(`${req.user.role} not authorized for this resource!`, 403)
        );
      }
      next();
    } catch (err) {
      return next(new ErrorHandler("Invalid Token!", 400));
    }
  }
);