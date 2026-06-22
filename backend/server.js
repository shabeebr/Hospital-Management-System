import app from "./app.js";
import cloudinary from "cloudinary";
import { Server } from "socket.io";
import { createServer } from "http";
import { Chat } from "./models/chatSchema.js";

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: [process.env.FRONTEND_URL, process.env.DASHBOARD_URL],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);
  
  socket.on("joinChat", ({ appointmentId }) => {
     socket.join(appointmentId);
     console.log("User joined room:", appointmentId);
  });

  socket.on("sendMessage", async (data) => {
     try {
       const { senderId, receiverId, message, appointmentId } = data;
       const newChat = await Chat.create({ senderId, receiverId, message, appointmentId });
       io.to(appointmentId).emit("receiveMessage", newChat);
     } catch (err) {
       console.error("Chat error:", err);
     }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

server.listen(process.env.PORT,()=>{
    console.log(`Server listening on port ${process.env.PORT}`);
    
});