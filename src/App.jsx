import React, { useEffect, useState } from 'react';
import Backup from './components/backup';

const App = () => {
  const [isChatReady, setIsChatReady] = useState(false);
  const [botpressInstance, setBotpressInstance] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(true);

  // Predefined questions
  const predefinedQuestions = [
    "Find all female profiles",
    "Show me profiles between the ages of 28 and 32",
    "List all profiles who are unmarried",
    "Find profiles located in 'Bangalore, Karnataka, India'",
    "Show me all profiles who are doctors.",
    "List all profiles with an annual income above 15,00,000",
    "Find all profiles with a postgraduate degree",
    "Show me all 'Brahmin' profiles",
    "List all profiles whose mother tongue is 'Gujarati'",
    "Show me profiles from a 'Nuclear' family",
    "Find all vegetarian profiles",
    "Show me profiles with 'Traditional' religious beliefs"
  ];

  useEffect(() => {
    // Load Botpress script
    const script = document.createElement('script');
    script.src = 'https://cdn.botpress.cloud/webchat/v3.2/inject.js';
    script.async = true;
    document.head.appendChild(script);

    script.onload = () => {
      // Initialize Botpress after script loads
      if (window.botpress) {
        const botpressConfig = {
          "botId": "cdef5b2b-256e-4c0e-9bfe-5e1c1934cbea",
          "configuration": {
            "version": "v2",
            "botName": "Ace's Assistant",
            "botDescription": "I can help you learn more about users profile's background and preferences. Ask me anything related to their profiles",
            "website": {},
            "email": {},
            "phone": {},
            "termsOfService": {},
            "privacyPolicy": {},
            "color": "#013A20",
            "variant": "solid",
            "headerVariant": "glass",
            "themeMode": "light",
            "fontFamily": "inter",
            "radius": 4,
            "feedbackEnabled": true,
            "footer": "[ by Botpress] (https://botpress.com/?from=webchat)",
            "allowFileUpload": true,
            "soundEnabled": true
          },
          "clientId": "9592ab0b-df1d-4bca-a1dc-00437c0cf955",
          "selector": "#webchat"
        };

        window.botpress.init(botpressConfig);
        setBotpressInstance(window.botpress);

        // Set up event listeners
        window.botpress.on("webchat:ready", () => {
          console.log('Botpress webchat is ready');
          setIsChatReady(true);
          window.botpress.open();
        });

        window.botpress.on("webchat:loaded", () => {
          console.log('Botpress webchat loaded');
          setIsChatReady(true);
        });

        // Listen for messages to show suggestions after bot responses
        window.botpress.on("webchat:message", (message) => {
          if (message && message.userId !== 'user') {
            // Show suggestions after bot response with delay
            setTimeout(() => {
              setShowSuggestions(true);
            }, 1000);
          } else if (message && message.userId === 'user') {
            // Hide suggestions when user sends a message
            setShowSuggestions(false);
          }
        });
      }
    };

    script.onerror = () => {
      console.error('Failed to load Botpress script');
    };

    return () => {
      // Cleanup script on component unmount
      if (script.parentNode) {
        document.head.removeChild(script);
      }
    };
  }, []);

  // Improved function to send messages to Botpress
  const sendQuestionToBot = async (question) => {
    if (!botpressInstance || !isChatReady) {
      console.log('Botpress not ready yet');
      return;
    }

    // Hide suggestions when sending a message
    setShowSuggestions(false);

    try {
      // Method 3: Alternative DOM manipulation approach with retry logic
      const sendViaDOM = () => {
        return new Promise((resolve, reject) => {
          let attempts = 0;
          const maxAttempts = 10;

          const tryToSend = () => {
            attempts++;

            // Try multiple selectors for the input field
            const selectors = [
              '#webchat textarea',
              '#webchat input[type="text"]',
              '[data-testid="chat-input"]',
              '.bp-chat-input',
              'textarea[placeholder*="Type"]',
              'input[placeholder*="Type"]',
              '.webchat-input textarea',
              '.webchat-input input'
            ];

            let chatInput = null;

            // Check for iframe first
            const iframe = document.querySelector('#webchat iframe');
            if (iframe) {
              try {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                for (const selector of selectors) {
                  chatInput = iframeDoc.querySelector(selector);
                  if (chatInput) break;
                }
              } catch (e) {
                console.warn('Cannot access iframe content:', e);
              }
            }

            // If not found in iframe, try main document
            if (!chatInput) {
              for (const selector of selectors) {
                chatInput = document.querySelector(selector);
                if (chatInput) break;
              }
            }

            if (chatInput && chatInput.offsetParent !== null) {
              try {
                // Clear existing content and set new value
                chatInput.value = '';
                chatInput.focus();

                // Use React's way of setting value
                const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
                  window.HTMLTextAreaElement?.prototype || window.HTMLInputElement.prototype,
                  'value'
                ).set;

                if (nativeInputValueSetter) {
                  nativeInputValueSetter.call(chatInput, question);
                } else {
                  chatInput.value = question;
                }

                // Trigger React events
                const inputEvent = new Event('input', { bubbles: true, cancelable: true });
                const changeEvent = new Event('change', { bubbles: true, cancelable: true });

                chatInput.dispatchEvent(inputEvent);
                chatInput.dispatchEvent(changeEvent);

                // Find and click send button or trigger enter
                setTimeout(() => {
                  // Try to find send button
                  const sendSelectors = [
                    'button[type="submit"]',
                    'button[aria-label*="send"]',
                    'button[aria-label*="Send"]',
                    '.send-button',
                    '.bp-send-button',
                    '[data-testid="send-button"]'
                  ];

                  let sendButton = null;
                  const container = iframe ? (iframe.contentDocument || iframe.contentWindow.document) : document;

                  for (const selector of sendSelectors) {
                    sendButton = container.querySelector(selector);
                    if (sendButton) break;
                  }

                  if (sendButton && !sendButton.disabled) {
                    sendButton.click();
                    resolve(true);
                  } else {
                    // Fallback to Enter key
                    const enterEvent = new KeyboardEvent('keydown', {
                      key: 'Enter',
                      keyCode: 13,
                      which: 13,
                      bubbles: true,
                      cancelable: true
                    });
                    chatInput.dispatchEvent(enterEvent);
                    resolve(true);
                  }
                }, 100);

              } catch (error) {
                console.error('Error sending message:', error);
                if (attempts < maxAttempts) {
                  setTimeout(tryToSend, 500);
                } else {
                  reject(error);
                }
              }
            } else {
              if (attempts < maxAttempts) {
                setTimeout(tryToSend, 500);
              } else {
                reject(new Error('Chat input not found after maximum attempts'));
              }
            }
          };

          tryToSend();
        });
      };

      await sendViaDOM();

    } catch (error) {
      console.error('Failed to send question to bot:', error);
      // Show suggestions again if failed
      setTimeout(() => {
        setShowSuggestions(true);
      }, 1000);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-100 shadow-sm">
          <div className="max-w-5xl mx-auto px-6 py-8 text-center">
            <div className="flex items-center justify-center space-x-3 mb-3">
              <div className="w-12 h-12 bg-gradient-to-r from-[#013A20] to-[#013A20] rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">AA</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900">
                Ace's Assistant
              </h1>
            </div>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Get personalized insights about profiles and preferences
            </p>
          </div>
        </header>

        {/* Main Chat Container */}
        <main className="max-w-5xl mx-auto px-6 py-8">
          <div className="relative">
            {/* Chat Interface with Integrated Design */}
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
              {/* Chat Header */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-100">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${isChatReady ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></div>
                  <span className="text-sm font-medium text-gray-700">
                    {isChatReady ? 'Assistant is online' : 'Connecting...'}
                  </span>
                </div>
              </div>

              {/* Chat Area */}
              <div className="relative">
                <div
                  id="webchat"
                  className="h-[600px] bg-gray-50"
                ></div>

                {/* Suggestion Pills Overlay - Above Chat Input */}
                {isChatReady && (
                  <div className="absolute bottom-4 left-4 right-4 z-50">
                    <div className="bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-gray-200 shadow-2xl">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-600">Suggested questions:</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                        {predefinedQuestions.map((question, index) => (
                          <button
                            key={index}
                            onClick={() => sendQuestionToBot(question)}
                            className="flex items-center p-3 text-left text-sm font-medium bg-gray-50 hover:bg-blue-50 
                            text-gray-700 hover:text-blue-700 rounded-xl border border-gray-200 hover:border-blue-200 
                            transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0
                            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                          >
                            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                              <span className="text-blue-600 text-xs font-bold">?</span>
                            </div>
                            <span className="line-clamp-2">{question}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Status Bar */}
              <div className="bg-gray-50 px-6 py-3 border-t border-gray-100">
                <div className="flex items-center justify-between text-sm">

                  {isChatReady && !showSuggestions && (
                    <button
                      className="text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200 
                      flex items-center space-x-1 hover:bg-blue-50 px-2 py-1 rounded-lg"
                    >
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default App;

