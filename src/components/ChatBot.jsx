import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Initial greeting message
      const greeting = getGreetingMessage();
      setMessages([{
        id: 1,
        text: greeting,
        sender: 'bot',
        timestamp: new Date()
      }]);
    }
  }, [isOpen, user]);

  const getGreetingMessage = () => {
    if (!isAuthenticated) {
      return "👋 Hello! I'm your Nextremitly assistant. I can help you navigate our payment platform. What would you like to know about?";
    }
    
    const userName = user?.nom_complet || user?.email?.split('@')[0] || 'there';
    const userType = user?.user_type;
    
    if (userType === 'merchant') {
      return `👋 Hello ${userName}! I'm here to help you with your merchant account. I can guide you to manage wallets, API keys, view transactions, test payments, and more. What can I help you find?`;
    } else {
      return `👋 Hello ${userName}! I'm here to help you navigate Nextremitly. I can help you find transaction history, profile settings, and payment features. What are you looking for?`;
    }
  };

  // Enhanced knowledge base with routing information
  const knowledgeBase = {
    // Navigation and Features
    navigation: {
      keywords: ['navigate', 'find', 'where', 'how to get to', 'location', 'menu', 'page'],
      responses: [
        {
          condition: (user) => user?.user_type === 'merchant',
          response: "As a merchant, you can access:\n• 🏠 Dashboard - Main page\n• 💳 Wallets - Manage payment wallets\n• 🔑 API Keys - Integration keys\n• 🧪 Test Payment - Try payment flows\n• 📚 Documentation - API docs\n• 📊 Transaction History - View all transactions\n• ⚙️ Profile - Account settings"
        },
        {
          condition: (user) => user?.user_type === 'buyer',
          response: "As a buyer, you can access:\n• 🏠 Dashboard - Main page\n• 📊 Transaction History - View your transactions\n• 👤 Profile - Personal settings\n• 💰 Send/Request Money - Payment features"
        },
        {
          condition: (user) => !user,
          response: "To get started:\n• 📝 Register - Create an account\n• 🔐 Login - Access your account\n• ❓ About - Learn about Nextremitly"
        }
      ]
    },

    // Wallet Management
    wallets: {
      keywords: ['wallet', 'payment method', 'bankily', 'paypal', 'stripe', 'sedad', 'mtn', 'add wallet', 'manage wallet'],
      responses: [
        {
          condition: (user) => user?.user_type === 'merchant',
          response: "To manage your wallets:\n• Go to **Wallets** in the navigation menu\n• Add new wallets from providers like Bankily, PayPal, Stripe, Sedad, MTN\n• Set primary wallet for default payments\n• Edit or delete existing wallets",
          action: () => navigate('/wallets')
        },
        {
          condition: (user) => user?.user_type === 'buyer',
          response: "Your wallet information is managed in your profile. Go to **Profile** to update your preferred payment methods.",
          action: () => navigate('/profile')
        }
      ]
    },

    // API Keys
    apiKeys: {
      keywords: ['api key', 'api keys', 'integration', 'test key', 'live key', 'ecommerce', 'developer'],
      responses: [
        {
          condition: (user) => user?.user_type === 'merchant',
          response: "To manage API keys:\n• Navigate to **API Keys** section\n• Generate test keys for development\n• Create live keys for production\n• Set permissions for each key\n• View usage statistics",
          action: () => navigate('/api-keys')
        },
        {
          condition: (user) => user?.user_type !== 'merchant',
          response: "API keys are only available for merchant accounts. You'll need to register as a merchant to access integration features."
        }
      ]
    },

    // Transactions
    transactions: {
      keywords: ['transaction', 'payment history', 'history', 'payments', 'money sent', 'money received'],
      responses: [
        {
          condition: () => true,
          response: "To view your transactions:\n• Click **Transaction History** or **Transactions** in the menu\n• Filter by date, status, or payment method\n• Search for specific transactions\n• Export transaction data",
          action: () => navigate('/history')
        }
      ]
    },

    // Testing Payments
    testing: {
      keywords: ['test payment', 'test', 'demo', 'try payment', 'payment flow', 'widget'],
      responses: [
        {
          condition: (user) => user?.user_type === 'merchant',
          response: "To test payments:\n• Go to **Test Payment** section\n• Create a test payment session\n• Use test phone numbers and OTP codes\n• Test different payment scenarios (success/failure)\n• Try the payment widget",
          action: () => navigate('/test-payment')
        },
        {
          condition: (user) => user?.user_type !== 'merchant',
          response: "Payment testing is available for merchant accounts. Buyers can make real payments through merchant websites."
        }
      ]
    },

    // Profile Management
    profile: {
      keywords: ['profile', 'settings', 'account', 'personal info', 'business info', 'password', 'change password'],
      responses: [
        {
          condition: () => true,
          response: "To manage your profile:\n• Go to **Profile** in the menu\n• Update personal/business information\n• Change your password\n• Verify your account status\n• Update contact details",
          action: () => navigate('/profile')
        }
      ]
    },

    // Documentation
    documentation: {
      keywords: ['documentation', 'docs', 'api docs', 'integration guide', 'how to integrate'],
      responses: [
        {
          condition: (user) => user?.user_type === 'merchant',
          response: "Access our documentation:\n• Click **Documentation** in the menu\n• Find API integration guides\n• View code examples\n• Learn about webhooks\n• Check authentication methods",
          action: () => navigate('/documentation')
        },
        {
          condition: (user) => user?.user_type !== 'merchant',
          response: "Documentation is primarily for developers and merchants. If you're interested in integrating Nextremitly, consider creating a merchant account."
        }
      ]
    },

    // Account Issues
    verification: {
      keywords: ['verify', 'verification', 'email verification', 'account verification', 'not verified'],
      responses: [
        {
          condition: () => true,
          response: "For account verification:\n• Check your email for verification codes\n• Go to **Profile** to see verification status\n• Resend verification email if needed\n• Contact support if issues persist"
        }
      ]
    },

    // General Help
    help: {
      keywords: ['help', 'support', 'contact', 'problem', 'issue', 'stuck'],
      responses: [
        {
          condition: () => true,
          response: "I'm here to help! I can assist you with:\n• 🧭 Navigation - Finding features\n• 💳 Wallets - Payment method setup\n• 🔑 API Keys - Integration help\n• 📊 Transactions - Payment history\n• ⚙️ Settings - Account management\n\nJust ask me about what you're looking for!"
        }
      ]
    }
  };

  const findBestResponse = (message) => {
    const lowerMessage = message.toLowerCase();
    
    // Check each category in knowledge base
    for (const [category, data] of Object.entries(knowledgeBase)) {
      const hasKeyword = data.keywords.some(keyword => 
        lowerMessage.includes(keyword.toLowerCase())
      );
      
      if (hasKeyword) {
        // Find the best matching response based on user condition
        const matchingResponse = data.responses.find(response => 
          response.condition(user)
        );
        
        if (matchingResponse) {
          return {
            text: matchingResponse.response,
            action: matchingResponse.action,
            category
          };
        }
      }
    }
    
    // Default response with suggestions
    return {
      text: "I'm not sure about that specific question, but I can help you with:\n\n• Finding features and pages\n• Managing wallets and payments\n• API integration (for merchants)\n• Account settings\n• Transaction history\n\nTry asking something like 'How do I manage wallets?' or 'Where can I find my transactions?'",
      category: 'default'
    };
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate typing delay
    setTimeout(() => {
      const response = findBestResponse(inputMessage);
      
      const botMessage = {
        id: Date.now() + 1,
        text: response.text,
        sender: 'bot',
        timestamp: new Date(),
        action: response.action,
        category: response.category
      };

      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1000);
  };

  const handleQuickAction = (action) => {
    if (action && typeof action === 'function') {
      action();
      setIsOpen(false);
    }
  };

  const quickSuggestions = [
    { text: "How do I manage wallets?", condition: (user) => user?.user_type === 'merchant' },
    { text: "Where are my transactions?", condition: () => true },
    { text: "How do I test payments?", condition: (user) => user?.user_type === 'merchant' },
    { text: "Where is my profile?", condition: () => true },
    { text: "How do I get API keys?", condition: (user) => user?.user_type === 'merchant' }
  ];

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Chat Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg transition-all duration-300 transform hover:scale-110"
        >
          {isOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-4l-4 4z" />
            </svg>
          )}
        </button>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-96 bg-white rounded-lg shadow-2xl border border-gray-200 flex flex-col z-50">
          {/* Header */}
          <div className="bg-blue-600 text-white p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                🤖
              </div>
              <div>
                <h3 className="font-semibold">Nextremitly Assistant</h3>
                <p className="text-xs text-blue-100">Here to help you navigate</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-blue-100 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.sender === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <p className="text-sm whitespace-pre-line">{message.text}</p>
                  {message.action && (
                    <button
                      onClick={() => handleQuickAction(message.action)}
                      className="mt-2 text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                    >
                      Take me there →
                    </button>
                  )}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions */}
          {messages.length === 1 && (
            <div className="px-4 pb-2">
              <p className="text-xs text-gray-500 mb-2">Quick suggestions:</p>
              <div className="flex flex-wrap gap-1">
                {quickSuggestions
                  .filter(suggestion => suggestion.condition(user))
                  .slice(0, 3)
                  .map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => setInputMessage(suggestion.text)}
                      className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full hover:bg-gray-200"
                    >
                      {suggestion.text}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim()}
                className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;