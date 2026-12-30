
import { useState } from "react";
import { Button, Input, Spin } from "antd";
import { SendOutlined, RobotOutlined, UserOutlined } from "@ant-design/icons";
import ReactMarkdown from "react-markdown";

const { TextArea } = Input;

export default function FinanceChatbot({ user, transactions }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const suggestions = [
    "How much did I spend?",
    "Which category costs me the most?",
    "How can I save more money?",
  ];

  async function sendMessage(text = input) {
    const message = text.trim();

    if (!message || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", content: message },
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const token = await user.getIdToken();

      const response = await fetch("https://fintrackr-ai-backend.onrender.com/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message,
          transactions,
          history: messages.slice(-10),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to get a response.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: data.reply },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: error.message || "Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel finance-chatbot">
      <div className="chatbot-header">
        <div>
          <span className="eyebrow">YOUR PERSONAL FINANCE ASSISTANT</span>
          <h3><RobotOutlined /> FinTrackr AI</h3>
          <p>Ask questions about your spending and savings.</p>
        </div>
        <span className="ai-status">● Online</span>
      </div>

      <div className="chatbot-messages">
        {messages.length === 0 && (
          <div className="chatbot-welcome">
            <div className="chatbot-welcome-icon">
              <RobotOutlined />
            </div>
            <h4>How can I help you today?</h4>
            <p>Ask me anything about your finances.</p>

            <div className="chatbot-suggestions">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => sendMessage(suggestion)}
                  disabled={loading}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((item, index) => (
          <div
            key={index}
            className={`chat-message ${item.role === "user" ? "user-message" : "ai-message"}`}
          >
            <div className="chat-message-avatar">
              {item.role === "user" ? <UserOutlined /> : <RobotOutlined />}
            </div>
            <div className="chat-message-content">
              <ReactMarkdown>{item.content}</ReactMarkdown>
            </div>
          </div>
        ))}

        {loading && (
          <div className="chat-loading">
            <Spin size="small" />
            <span>FinTrackr AI is thinking...</span>
          </div>
        )}
      </div>

      <div className="chatbot-input-area">
        <TextArea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onPressEnter={(event) => {
            if (!event.shiftKey) {
              event.preventDefault();
              sendMessage();
            }
          }}
          placeholder="Ask something about your finances..."
          autoSize={{ minRows: 1, maxRows: 4 }}
          disabled={loading}
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={() => sendMessage()}
          loading={loading}
          disabled={!input.trim()}
        >
          Send
        </Button>
      </div>

      <div className="chatbot-footer">
        AI responses may not always be accurate. Verify important financial decisions.
      </div>
    </section>
  );
}
