import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import { Chat } from "../models/chatSchema.js";
import ErrorHandler from "../middlewares/errorMiddlewares.js";

export const getChatHistory = catchAsyncErrors(async (req, res, next) => {
  const { appointmentId } = req.params;
  
  if (!appointmentId) {
    return next(new ErrorHandler("Appointment ID is required", 400));
  }

  const chats = await Chat.find({ appointmentId }).sort({ timestamp: 1 });

  res.status(200).json({
    success: true,
    chats,
  });
});
