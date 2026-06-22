import React, { useState, useEffect, useContext, useRef } from "react";
import { io } from "socket.io-client";
import axios from "axios";
import { Context } from "../main";

// Create socket connection
const socket = io("http://localhost:4000", { withCredentials: true });

const ChatBox = ({ appointmentId, otherUserName, otherUserId, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const { user } = useContext(Context);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await axios.get(`http://localhost:4000/api/v1/chat/${appointmentId}`, {
          withCredentials: true,
        });
        setMessages(data.chats);
      } catch (err) {
        console.error("Failed to fetch chat history");
      }
    };
    fetchHistory();

    socket.emit("joinChat", { appointmentId });

    socket.on("receiveMessage", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.off("receiveMessage");
    };
  }, [appointmentId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    socket.emit("sendMessage", {
      senderId: user._id,
      receiverId: otherUserId,
      message: newMessage,
      appointmentId,
    });
    setNewMessage("");
  };

  return (
    <div className="chat-box" style={{ position: "fixed", bottom: "20px", right: "20px", width: "350px", height: "450px", backgroundColor: "white", border: "1px solid #ddd", borderRadius: "10px", display: "flex", flexDirection: "column", zIndex: 1000, boxShadow: "0 4px 8px rgba(0,0,0,0.1)" }}>
      <div className="chat-header" style={{ padding: "15px", backgroundColor: "#271776", color: "white", borderTopLeftRadius: "10px", borderTopRightRadius: "10px", display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: "bold" }}>
        <span>Chat with {otherUserName}</span>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "white", cursor: "pointer", fontSize: "18px" }}>&times;</button>
      </div>
      <div className="chat-body" style={{ flex: 1, padding: "15px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "10px", backgroundColor: "#f9f9f9" }}>
        {messages.map((msg, index) => (
          <div key={index} style={{ alignSelf: msg.senderId === user._id ? "flex-end" : "flex-start", backgroundColor: msg.senderId === user._id ? "#271776" : "#e9ecef", color: msg.senderId === user._id ? "white" : "black", padding: "10px", borderRadius: "10px", maxWidth: "80%", wordWrap: "break-word" }}>
            {msg.message}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={sendMessage} className="chat-footer" style={{ padding: "10px", borderTop: "1px solid #ddd", display: "flex", backgroundColor: "white", borderBottomLeftRadius: "10px", borderBottomRightRadius: "10px" }}>
        <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type a message..." style={{ flex: 1, padding: "10px", border: "1px solid #ccc", borderRadius: "5px", outline: "none" }} />
        <button type="submit" style={{ marginLeft: "10px", padding: "10px 15px", backgroundColor: "#271776", color: "white", border: "none", borderRadius: "5px", cursor: "pointer" }}>Send</button>
      </form>
    </div>
  );
};

export default ChatBox;
