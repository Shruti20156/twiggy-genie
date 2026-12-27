import { useEffect, useState } from "react";
import { Bot, LoaderCircle, Send, User } from "lucide-react";
import api from "../services/api";

const INITIAL_MESSAGE = {
  role: "genie",
  text: "Hi! I'm Twiggy Genie 🍔 What would you like to eat today?"
};

function ChatBox() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(() => {
    try {
      const savedMessages = localStorage.getItem("genieMessages");
      const parsedMessages = savedMessages ? JSON.parse(savedMessages) : null;

      if (
        Array.isArray(parsedMessages) &&
        parsedMessages.every(
          (savedMessage) =>
            savedMessage &&
            (savedMessage.role === "genie" || savedMessage.role === "user") &&
            typeof savedMessage.text === "string"
        )
      ) {
        return parsedMessages;
      }
    } catch {
      // Use a fresh conversation if stored history cannot be read.
    }

    return [INITIAL_MESSAGE];
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem("genieMessages", JSON.stringify(messages));
  }, [messages]);

  const sendMessage = async (event) => {
    event.preventDefault();

    if (!message.trim() || loading) {
      return;
    }

    const userMessage = message.trim();
    setMessages((previousMessages) => [
      ...previousMessages,
      { role: "user", text: userMessage }
    ]);
    setMessage("");
    setLoading(true);

    try {
      const history = messages
        .filter((item) => item.role === "user" || item.role === "genie")
        .slice(-12)
        .map((item) => ({ role: item.role === "genie" ? "model" : "user", text: item.text }));
      const response = await api.post("/genie/chat", {
        message: userMessage,
        history
      });

      setMessages((previousMessages) => [
        ...previousMessages,
        { role: "genie", text: response.data.reply }
      ]);
    } catch (error) {
      setMessages((previousMessages) => [
        ...previousMessages,
        {
          role: "genie",
          text:
            error.response?.data?.message ||
            "Sorry! Something went wrong. Please try again."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div className="bot-avatar">
          <Bot size={25} aria-hidden="true" />
        </div>
        <div>
          <h3>Twiggy Genie</h3>
          <p>Your personal food assistant</p>
        </div>
        <span className="online-dot" aria-label="Online" />
      </div>

      <div className="chat-messages" aria-live="polite">
        {messages.map((chatMessage, index) => (
          <div
            key={`${chatMessage.role}-${index}`}
            className={`message ${
              chatMessage.role === "user" ? "user-message" : "genie-message"
            }`}
          >
            <div className="message-avatar">
              {chatMessage.role === "user" ? (
                <User size={18} aria-hidden="true" />
              ) : (
                <Bot size={18} aria-hidden="true" />
              )}
            </div>
            <div className="message-text">{chatMessage.text}</div>
          </div>
        ))}

        {loading && (
          <div className="typing" role="status">
            <LoaderCircle className="spinner" size={18} aria-hidden="true" />
            Genie is thinking...
          </div>
        )}
      </div>

      <form className="chat-input" onSubmit={sendMessage}>
        <input
          type="text"
          placeholder="Ask Genie what you want to eat..."
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          disabled={loading}
          aria-label="Message Genie"
        />
        <button type="submit" disabled={loading || !message.trim()}>
          <Send size={20} aria-hidden="true" />
          <span className="visually-hidden">Send message</span>
        </button>
      </form>
    </div>
  );
}

export default ChatBox;