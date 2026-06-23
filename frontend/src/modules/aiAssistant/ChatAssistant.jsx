import { useState, useRef, useEffect } from 'react';
import { FaPaperPlane, FaRobot, FaUser } from 'react-icons/fa';
import ReactMarkdown from 'react-markdown';
import { chatWithAI } from '../../services/ai.service';

export default function ChatAssistant() {
  const [msg, setMsg] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chat, setChat] = useState([
    { sender: 'ai', text: 'Hello! I can help you find Train, Bus, and Flight tickets.' }
  ]);
  
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!msg.trim()) return;

    const userMsg = msg;
    setChat(prev => [...prev, { sender: 'user', text: userMsg }]);
    setMsg('');
    setIsTyping(true);

    try {
      const response = await chatWithAI(userMsg);
      if (response && response.status === 'success') {
        const replyText = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);
        setChat(prev => [...prev, { sender: 'ai', text: replyText }]);
      } else {
        setChat(prev => [...prev, { sender: 'ai', text: 'Sorry, I encountered an error.' }]);
      }
    } catch (error) {
      console.error(error);
      setChat(prev => [...prev, { sender: 'ai', text: error.message || 'Sorry, I encountered an error.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f3f4f6] p-4 md:p-8 flex justify-center font-sans">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-xl border border-gray-200 flex flex-col h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-center relative shadow-sm z-10">
          <div className="flex flex-col items-center">
            <h2 className="font-bold text-gray-800 text-lg">AI Ticket Supporter</h2>
            <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Assistant</p>
          </div>
        </div>
        
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-white">
          {chat.map((c, i) => (
            <div key={i} className={`flex gap-4 ${c.sender === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-sm flex items-center justify-center text-white flex-shrink-0 mt-1 ${c.sender === 'user' ? 'bg-blue-600 rounded-full' : 'bg-emerald-600'}`}>
                {c.sender === 'user' ? <FaUser className="text-xs" /> : <FaRobot className="text-lg" />}
              </div>
              <div className={`max-w-[80%] text-[15px] leading-relaxed text-gray-800 ${c.sender === 'user' ? 'bg-gray-100 px-5 py-3 rounded-2xl rounded-tr-sm' : ''}`}>
                {c.sender === 'ai' ? (
                  <div className="prose prose-sm prose-p:my-1 prose-headings:my-2 prose-ul:my-1 max-w-none prose-strong:text-gray-900">
                     <ReactMarkdown>{c.text}</ReactMarkdown>
                  </div>
                ) : (
                  c.text
                )}
              </div>
            </div>
          ))}
          
          {isTyping && (
             <div className="flex gap-4">
              <div className="w-8 h-8 rounded-sm flex items-center justify-center text-white flex-shrink-0 mt-1 bg-emerald-600">
                <FaRobot className="text-lg" />
              </div>
              <div className="flex items-center gap-1.5 h-10 px-2">
                 <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                 <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                 <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-white border-t border-gray-100">
          <form onSubmit={handleSend} className="relative flex items-center shadow-sm rounded-xl border border-gray-300 bg-white focus-within:ring-1 focus-within:ring-gray-300 focus-within:border-gray-400 transition-all">
            <input 
              type="text" 
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder="Send a message..." 
              className="flex-1 p-3 pl-4 bg-transparent outline-none text-gray-800 placeholder-gray-500"
              disabled={isTyping}
            />
            <button disabled={isTyping || !msg.trim()} type="submit" className="w-10 h-10 mr-1 rounded-lg flex items-center justify-center bg-blue-600 text-white shadow-sm hover:bg-blue-700 transition-colors disabled:bg-transparent disabled:text-gray-300 disabled:shadow-none disabled:cursor-not-allowed">
              <FaPaperPlane />
            </button>
          </form>
          <div className="text-center mt-2 text-[10px] text-gray-400">
            AI Assistant can make mistakes. Consider verifying important information.
          </div>
        </div>
      </div>
    </div>
  );
}