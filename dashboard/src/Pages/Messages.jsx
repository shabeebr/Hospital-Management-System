import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { FaEnvelopeOpen } from "react-icons/fa";

const Messages = () => {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await axios.get("http://localhost:4000/api/v1/message/getall", {
          withCredentials: true,
        });
        setMessages(response.data.messages);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch messages");
      }
    };
    fetchMessages();
  }, []);

  return (
    <div className="messages-page">
      <div className="messages-header">
        <FaEnvelopeOpen className="header-icon" />
        <h2>Patient Messages</h2>
        <p>Review contact forms and queries submitted by patients.</p>
      </div>

      <div className="messages-container">
        {messages.length > 0 ? (
          messages.map((message) => (
            <div key={message._id} className="message-card">
              <div className="message-card-header">
                <h3>
                  {message.firstName} {message.lastName}
                </h3>
              </div>
              <div className="message-details">
                <p>
                  <strong>Email:</strong> {message.email}
                </p>
                <p>
                  <strong>Phone:</strong> {message.phone}
                </p>
              </div>
              <div className="message-content">
                <p>{message.message}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="no-messages">
            <p>No messages received yet. ✉️</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
