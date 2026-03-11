import { useState, useEffect, useRef} from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

const ChatBot = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const chatContainerRef = useRef(null);

  // Load messages from localStorage when the component mounts
  useEffect(() => {
    const savedMessages = JSON.parse(localStorage.getItem("chatMessages"));
    if (savedMessages) {
      setMessages(savedMessages);
    }
  }, []);

    // Update localStorage whenever the messages change
    useEffect(() => {
      if (messages.length > 0) {
        localStorage.setItem("chatMessages", JSON.stringify(messages));
      }
    }, [messages]);

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const newMessage = { sender: "user", text: inputMessage };
    setMessages((prev) => [...prev, newMessage]);

    setInputMessage("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "/api/support",
        { message: inputMessage ,conversationHistory: messages},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const botResponse = { sender: "bot", text: res.data.response };

      setMessages((prev) => [...prev, botResponse]);
    } catch (error) {
      console.log("Error in sending message:", error);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "⚠️ Error: Unable to respond" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const formatMessage = (message) => {
    return message
      .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>") // Bold
      .replace(/\*(.*?)\*/g, "<i>$1</i>") // Italics
      .replace(/\n/g, "<br />") // New lines
      .replace(/^\* (.*?)$/gm, "<ul><li>$1</li></ul>") // Bullet lists (basic)
  };

  return (
    <div className="flex justify-center items-center h-screen bg-conic-150 p-4 c">
      <Navbar />
      <div className="w-full max-w-lg bg-white shadow-lg rounded-xl flex flex-col overflow-hidden mt-12">
        {/* Chat header */}
          <div className="bg-blue-600 text-white p-4 text-center font-semibold text-lg">
            💬 AI ChatBot
          </div>

          {/* Chat messages area */}
        <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3 min-h-96 max-h-96 bg-gray-50">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`px-4 py-2 rounded-lg text-sm max-w-xs shadow-md ${
                  msg.sender === "user"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-900"
                }`}
                dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }}
              />
            </div>
          ))}
        </div>

        {/* Input area */}
        <div className="flex p-3 border-t border-gray-300 bg-white">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask me something..."
            disabled={loading}
            className="flex-1 p-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={sendMessage}
            disabled={loading}
            className="ml-2 px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-gray-400 transition font-medium"
          >
            {loading ? "..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;
