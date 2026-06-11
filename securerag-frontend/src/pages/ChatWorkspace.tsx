import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, FileText, Loader2, Sparkles, ShieldAlert } from "lucide-react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import axiosClient from "../api/axiosClient";

interface Message {
  id: string;
  sender: "user" | "ai";
  content: string;
  sources?: string[];
}

export default function ChatWorkspace() {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([
    { id: "1", sender: "ai", content: "Hello! I am your Internal AI Assistant. What would you like to know from the vectorized documents?" },
  ]);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(() => { scrollToBottom(); }, [messages, isTyping]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const question = input.trim();
    setMessages((prev) => [...prev, { id: Date.now().toString(), sender: "user", content: question }]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await axiosClient.post("/Chat/ask", { question: question });
      const newAiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        content: response.data.answer,
        sources: response.data.sources, 
      };
      setMessages((prev) => [...prev, newAiMsg]);
    } catch (error) {
      toast.error("Error connecting to AI Server!");
      setMessages((prev) => [...prev, { id: Date.now().toString(), sender: "ai", content: "Sorry, the AI system is currently encountering an issue. Please try again later." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") { e.preventDefault(); handleSendMessage(); }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col h-screen p-4 md:p-6 lg:p-8 max-w-6xl mx-auto w-full"
    >
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-xl mr-3 shadow-lg">
              <Bot className="w-7 h-7 text-white" />
            </div>
            Secure<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">RAG</span> Workspace
          </h1>
          <p className="text-gray-500 mt-2 font-medium">Query internal knowledge with Enterprise-grade precision and security.</p>
        </div>
      </div>

      {/* Khung Chat */}
      <div className="flex-1 bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-100 overflow-hidden flex flex-col relative">
        {/* Nền trang trí nhẹ */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-blue-50/30 rounded-full blur-3xl pointer-events-none"></div>

        {/* Vùng Tin nhắn */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 z-10 scrollbar-hide">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div 
                key={msg.id} 
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`flex max-w-[85%] md:max-w-[75%] ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}>
                  
                  <div className="flex-shrink-0 mt-auto">
                    {msg.sender === "user" ? (
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center ml-3 shadow-md">
                        <User className="w-5 h-5 text-white" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 bg-gradient-to-br from-gray-700 to-gray-900 rounded-full flex items-center justify-center mr-3 shadow-md">
                        <Sparkles className="w-5 h-5 text-yellow-300" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col">
                    <div className={`p-4 md:p-5 rounded-3xl text-[15px] leading-relaxed shadow-sm ${msg.sender === "user" ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-br-sm" : "bg-white text-gray-800 border border-gray-100 rounded-bl-sm"}`}>
                      {msg.content}
                    </div>

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {msg.sources.map((src, idx) => (
                          <motion.div 
                            whileHover={{ scale: 1.05 }}
                            key={idx} 
                            className="flex items-center px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-lg text-xs font-bold text-indigo-700 shadow-sm cursor-pointer transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5 mr-1.5" />
                            <span className="truncate max-w-[200px]">{src}</span>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

            {isTyping && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
                <div className="flex flex-row max-w-[80%] items-end">
                  <div className="w-10 h-10 bg-gradient-to-br from-gray-700 to-gray-900 rounded-full flex items-center justify-center mr-3 shadow-md">
                    <Sparkles className="w-5 h-5 text-yellow-300" />
                  </div>
                  <div className="p-4 md:p-5 rounded-3xl bg-white border border-gray-100 flex items-center rounded-bl-sm shadow-sm">
                    <Loader2 className="w-5 h-5 text-blue-500 animate-spin mr-3" />
                    <span className="text-gray-500 text-sm font-semibold tracking-wide">AI is analyzing documents...</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-5 md:p-6 bg-white/50 backdrop-blur-md border-t border-gray-100 z-10">
          <div className="flex items-center bg-white border-2 border-gray-100 rounded-2xl px-2 py-1 focus-within:ring-4 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all shadow-sm">
            <input 
              type="text" 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              onKeyDown={handleKeyDown} 
              placeholder="Type your question to query internal documents..." 
              className="flex-1 bg-transparent py-3 md:py-4 px-4 outline-none text-gray-800 placeholder-gray-400 font-medium" 
            />
            <button 
              onClick={handleSendMessage} 
              disabled={!input.trim() || isTyping} 
              className={`p-3 rounded-xl flex items-center justify-center transition-all ${input.trim() && !isTyping ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md hover:shadow-lg transform hover:-translate-y-0.5" : "bg-gray-100 text-gray-300 cursor-not-allowed"}`}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <div className="text-center mt-4">
             <span className="text-xs font-medium text-gray-400 flex items-center justify-center">
               <ShieldAlert className="w-3.5 h-3.5 mr-1" />
               The system only retrieves data from authorized documents. AI can make mistakes, please verify citations.
             </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}