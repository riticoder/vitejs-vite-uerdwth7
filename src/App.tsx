import React, { useState, useRef, useEffect } from 'react';
import { Upload, Send, Trash2, FileText, Mic, MicOff, Languages } from 'lucide-react';

export default function RAGAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [knowledgeBase, setKnowledgeBase] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिंदी (Hindi)' },
    { code: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)' },
    { code: 'mr', name: 'मराठी (Marathi)' },
    { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
    { code: 'bn', name: 'বাংলা (Bengali)' }
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files);
    
    for (const file of files) {
      if (file.type === 'application/pdf' || file.type === 'text/plain') {
        try {
          const text = await extractTextFromFile(file);
          setUploadedFiles(prev => [...prev, { name: file.name, content: text }]);
          setKnowledgeBase(prev => prev + '\n\n' + text);
          
          setMessages(prev => [...prev, {
            type: 'system',
            content: `✓ File uploaded: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`
          }]);
        } catch (error) {
          setMessages(prev => [...prev, {
            type: 'error',
            content: `✗ Failed to upload ${file.name}: ${error.message}`
          }]);
        }
      } else {
        setMessages(prev => [...prev, {
          type: 'error',
          content: `✗ Unsupported file type: ${file.name}. Please upload PDF or TXT files.`
        }]);
      }
    }
  };

  const extractTextFromFile = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        if (file.type === 'text/plain') {
          resolve(e.target.result);
        } else if (file.type === 'application/pdf') {
          const text = e.target.result;
          resolve(`[PDF Content from ${file.name}]\n${text}`);
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      
      if (file.type === 'text/plain') {
        reader.readAsText(file);
      } else {
        reader.readAsText(file);
      }
    });
  };

  const getLanguageText = (key) => {
    const translations = {
      noFiles: {
        en: "Please upload a file first to build the knowledge base.",
        hi: "कृपया पहले एक फ़ाइल अपलोड करें।",
        pa: "ਕਿਰਪਾ ਕਰਕੇ ਪਹਿਲਾਂ ਇੱਕ ਫਾਈਲ ਅੱਪਲੋਡ ਕਰੋ।",
        mr: "कृपया प्रथम एक फाइल अपलोड करा.",
        gu: "કૃપા કરીને પહેલા એક ફાઇલ અપલોડ કરો.",
        bn: "অনুগ্রহ করে প্রথমে একটি ফাইল আপলোড করুন।"
      },
      noInfo: {
        en: "I couldn't find relevant information for your question in the uploaded documents.",
        hi: "मुझे आपके प्रश्न से संबंधित जानकारी अपलोड किए गए दस्तावेज़ों में नहीं मिली।",
        pa: "ਮੈਨੂੰ ਅੱਪਲੋਡ ਕੀਤੇ ਦਸਤਾਵੇਜ਼ਾਂ ਵਿੱਚ ਤੁਹਾਡੇ ਸਵਾਲ ਦੀ ਸੰਬੰਧਿਤ ਜਾਣਕਾਰੀ ਨਹੀਂ ਮਿਲੀ।",
        mr: "अपलोड केलेल्या दस्तऐवजांमध्ये मला तुमच्या प्रश्नाशी संबंधित माहिती सापडली नाही.",
        gu: "અપલોડ કરેલા દસ્તાવેજોમાં મને તમારા પ્રશ્ન માટે સંબંધિત માહિતી મળી નથી.",
        bn: "আপলোড করা নথিগুলিতে আপনার প্রশ্নের জন্য প্রাসঙ্গিক তথ্য পাইনি।"
      },
      basedOn: {
        en: "Based on the uploaded documents:",
        hi: "अपलोड किए गए दस्तावेज़ों के आधार पर:",
        pa: "ਅੱਪਲੋਡ ਕੀਤੇ ਦਸਤਾਵੇਜ਼ਾਂ ਦੇ ਆਧਾਰ 'ਤੇ:",
        mr: "अपलोड केलेल्या दस्तऐवजांवर आधारित:",
        gu: "અપલોડ કરેલા દસ્તાવેજોના આધારે:",
        bn: "আপলোড করা নথির উপর ভিত্তি করে:"
      },
      helpMore: {
        en: "Can I help you with anything else?",
        hi: "क्या मैं और कुछ मदद कर सकता हूं?",
        pa: "ਕੀ ਮੈਂ ਹੋਰ ਕੁਝ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?",
        mr: "मी तुम्हाला आणखी काही मदत करू शकतो का?",
        gu: "શું હું તમને બીજું કંઈ મદદ કરી શકું?",
        bn: "আমি কি আপনাকে অন্য কিছুতে সাহায্য করতে পারি?"
      }
    };
    
    return translations[key][selectedLanguage] || translations[key]['en'];
  };

  const findRelevantContext = (query) => {
    if (!knowledgeBase) return '';
    
    const queryLower = query.toLowerCase();
    const sentences = knowledgeBase.split(/[.!?]\s+/);
    
    const relevant = sentences
      .map(sentence => {
        const sentenceLower = sentence.toLowerCase();
        const words = queryLower.split(/\s+/);
        const score = words.filter(word => sentenceLower.includes(word)).length;
        return { sentence, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(item => item.sentence);
    
    return relevant.join('. ');
  };

  const generateResponse = async (userMessage) => {
    if (!knowledgeBase) {
      return getLanguageText('noFiles');
    }

    const context = findRelevantContext(userMessage);
    
    if (!context) {
      return getLanguageText('noInfo');
    }

    const response = `${getLanguageText('basedOn')}\n\n${context}\n\n${getLanguageText('helpMore')}`;
    return response;
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { type: 'user', content: userMessage }]);
    setIsProcessing(true);
    setIsSpeaking(true);

    try {
      const response = await generateResponse(userMessage);
      
      setMessages(prev => [...prev, { type: 'assistant', content: response }]);

      if (voiceEnabled) {
        speakText(response);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'error',
        content: `Error: ${error.message}`
      }]);
    } finally {
      setIsProcessing(false);
      setTimeout(() => setIsSpeaking(false), 2000);
    }
  };

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = selectedLanguage === 'hi' ? 'hi-IN' : 
                       selectedLanguage === 'pa' ? 'pa-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  const clearKnowledgeBase = () => {
    setUploadedFiles([]);
    setKnowledgeBase('');
    setMessages(prev => [...prev, {
      type: 'system',
      content: 'Knowledge base cleared. Please upload new files.'
    }]);
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50">
      {/* Left Panel - File Upload & Settings */}
      <div className="w-80 bg-white/90 backdrop-blur-sm border-r border-orange-200 flex flex-col shadow-xl">
        <div className="p-4 border-b border-orange-200 bg-gradient-to-r from-orange-400 to-pink-400">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-6 h-6" />
            Vendor Assistant
          </h1>
          <p className="text-xs text-orange-100 mt-1">Inventory Management RAG</p>
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              📁 Upload Documents
            </label>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full px-4 py-3 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white rounded-lg flex items-center justify-center gap-2 transition shadow-md"
            >
              <Upload className="w-5 h-5" />
              Choose Files
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />
            <p className="text-xs text-gray-500 mt-2">
              Supported: PDF, TXT files
            </p>
          </div>

          {uploadedFiles.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">
                  📚 Uploaded Files ({uploadedFiles.length})
                </label>
                <button
                  onClick={clearKnowledgeBase}
                  className="text-xs text-red-500 hover:text-red-600 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear
                </button>
              </div>
              <div className="space-y-2">
                {uploadedFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="p-2 bg-orange-50 rounded text-xs text-gray-700 flex items-start gap-2 border border-orange-200"
                  >
                    <FileText className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                    <span className="break-all">{file.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Languages className="w-4 h-4 inline mr-1" />
              Language / भाषा
            </label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full px-3 py-2 bg-white text-gray-700 rounded-lg border border-orange-300 focus:border-orange-500 focus:outline-none"
            >
              {languages.map(lang => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="flex items-center gap-2 cursor-pointer p-3 bg-orange-50 rounded-lg border border-orange-200">
              <input
                type="checkbox"
                checked={voiceEnabled}
                onChange={(e) => setVoiceEnabled(e.target.checked)}
                className="w-4 h-4 text-orange-500"
              />
              <span className="text-sm text-gray-700 flex items-center gap-2">
                {voiceEnabled ? <Mic className="w-4 h-4 text-orange-500" /> : <MicOff className="w-4 h-4 text-gray-400" />}
                Voice Response
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Right Panel - Animated Character & Chat */}
      <div className="flex-1 flex flex-col">
        {/* Animated Character */}
        <div className="p-6 bg-gradient-to-b from-orange-100 to-transparent flex justify-center items-center">
          <div className="relative">
            {/* Character Container with Animation */}
            <div className={`transition-all duration-500 ${isSpeaking ? 'scale-105' : 'scale-100'}`}>
              <svg viewBox="0 0 200 280" className="w-48 h-64">
                {/* Body - Orange Hoodie */}
                <ellipse cx="100" cy="180" rx="50" ry="65" fill="#E84118"/>
                
                {/* Hoodie Details */}
                <rect x="85" y="150" width="30" height="80" rx="5" fill="#C23616"/>
                <circle cx="95" cy="165" r="8" fill="#E84118"/>
                <circle cx="105" cy="165" r="8" fill="#E84118"/>
                
                {/* Pockets */}
                <rect x="60" y="200" width="30" height="20" rx="5" fill="#C23616"/>
                <rect x="110" y="200" width="30" height="20" rx="5" fill="#C23616"/>
                
                {/* Head */}
                <circle cx="100" cy="80" r="35" fill="#FFD7BA"/>
                
                {/* Hat - Orange with ears */}
                <ellipse cx="100" cy="50" rx="40" ry="25" fill="#F79F1F"/>
                <ellipse cx="100" cy="45" rx="38" ry="20" fill="#EE8000"/>
                
                {/* Cat Ears on Hat */}
                <path d="M 70 45 L 65 30 L 75 40 Z" fill="#F79F1F"/>
                <path d="M 130 45 L 135 30 L 125 40 Z" fill="#F79F1F"/>
                <path d="M 72 42 L 69 32 L 76 38 Z" fill="#EE8000"/>
                <path d="M 128 42 L 131 32 L 124 38 Z" fill="#EE8000"/>
                
                {/* Hair */}
                <path d="M 65 75 Q 60 85 65 95 L 70 85 Z" fill="#2C3E50"/>
                <path d="M 135 75 Q 140 85 135 95 L 130 85 Z" fill="#2C3E50"/>
                <path d="M 75 55 Q 70 65 72 75 L 78 65 Z" fill="#2C3E50"/>
                <path d="M 125 55 Q 130 65 128 75 L 122 65 Z" fill="#2C3E50"/>
                
                {/* Eyes - Animated when speaking */}
                <g className={isSpeaking ? 'animate-pulse' : ''}>
                  <ellipse cx="88" cy="80" rx="8" ry="10" fill="white"/>
                  <ellipse cx="112" cy="80" rx="8" ry="10" fill="white"/>
                  <circle cx="88" cy="82" r="5" fill="#8B4513"/>
                  <circle cx="112" cy="82" r="5" fill="#8B4513"/>
                  <circle cx="90" cy="80" r="2" fill="white"/>
                  <circle cx="114" cy="80" r="2" fill="white"/>
                </g>
                
                {/* Blush */}
                <ellipse cx="75" cy="88" rx="8" ry="5" fill="#FFB6C1" opacity="0.5"/>
                <ellipse cx="125" cy="88" rx="8" ry="5" fill="#FFB6C1" opacity="0.5"/>
                
                {/* Mouth - Animated when speaking */}
                {isSpeaking ? (
                  <ellipse cx="100" cy="95" rx="6" ry="4" fill="#2C3E50" className="animate-pulse"/>
                ) : (
                  <path d="M 92 93 Q 100 98 108 93" stroke="#2C3E50" strokeWidth="2" fill="none"/>
                )}
                
                {/* Backpack straps */}
                <rect x="75" y="120" width="8" height="50" rx="4" fill="#2C3E50"/>
                <rect x="117" y="120" width="8" height="50" rx="4" fill="#2C3E50"/>
                
                {/* Skirt */}
                <path d="M 60 240 L 50 265 L 150 265 L 140 240 Z" fill="#7F8C8D"/>
                
                {/* Legs */}
                <rect x="70" y="265" width="15" height="35" rx="3" fill="#000"/>
                <rect x="115" y="265" width="15" height="35" rx="3" fill="#000"/>
                
                {/* Shoes */}
                <ellipse cx="77" cy="295" rx="12" ry="8" fill="#2C3E50"/>
                <ellipse cx="122" cy="295" rx="12" ry="8" fill="#2C3E50"/>
                <ellipse cx="77" cy="295" rx="8" ry="5" fill="white"/>
                <ellipse cx="122" cy="295" rx="8" ry="5" fill="white"/>
              </svg>
            </div>
            
            {/* Speech Indicator */}
            {isSpeaking && (
              <div className="absolute -right-8 top-12 bg-white rounded-full p-2 shadow-lg animate-bounce">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-pink-500 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 mt-8">
              <div className="text-lg mb-2">👋 Hello! I'm your assistant</div>
              <p className="text-sm">Upload documents and ask me anything!</p>
            </div>
          )}
          
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-2xl px-4 py-3 rounded-2xl ${
                  msg.type === 'user'
                    ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white'
                    : msg.type === 'error'
                    ? 'bg-red-100 text-red-700 border border-red-300'
                    : msg.type === 'system'
                    ? 'bg-gray-100 text-gray-600 text-sm'
                    : 'bg-white text-gray-800 shadow-md border border-orange-200'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.content}</div>
              </div>
            </div>
          ))}
          
          {isProcessing && (
            <div className="flex justify-start">
              <div className="bg-white text-gray-600 px-4 py-3 rounded-2xl shadow-md border border-orange-200">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white/80 backdrop-blur-sm border-t border-orange-200">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={
                uploadedFiles.length > 0
                  ? "Ask me anything..."
                  : "Upload documents first..."
              }
              disabled={uploadedFiles.length === 0 || isProcessing}
              className="flex-1 px-4 py-3 bg-white text-gray-800 rounded-xl border-2 border-orange-300 focus:outline-none focus:border-orange-500 disabled:opacity-50 disabled:bg-gray-50"
            />
            <button
              onClick={handleSendMessage}
              disabled={!input.trim() || uploadedFiles.length === 0 || isProcessing}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 disabled:from-gray-300 disabled:to-gray-400 text-white rounded-xl flex items-center gap-2 transition shadow-md"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}