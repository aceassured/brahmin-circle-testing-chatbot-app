// src/components/Chatbot.jsx

import React, { useState } from 'react';

function Chatbot() {
  // State to manage whether the chatbot is open or closed
  const [isOpen, setIsOpen] = useState(false);

  // Function to toggle the chatbot's visibility
  const toggleChatbot = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {/* The Chatbot Panel */}
      {/* We use a conditional class to show/hide the panel with a smooth transition */}
      <div
        className={`
          fixed top-0 right-0 h-full bg-white shadow-2xl z-50
          transition-transform duration-300 ease-in-out
          w-full lg:w-1/2  // Full width on small screens, half on large (lg) and up
          ${isOpen ? 'translate-x-0' : 'translate-x-full'} // Slide in from the right
        `}
      >
        {/* Header with a close button */}
        <div className="p-4 bg-gray-100 border-b flex justify-between items-center">
          <h2 className="font-bold text-lg">Chat Assistant</h2>
          <button
            onClick={toggleChatbot}
            className="text-gray-600 hover:text-gray-900"
            aria-label="Close chat"
          >
            {/* Close Icon (X) */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Your Botpress iframe */}
        <iframe
          src="https://cdn.botpress.cloud/webchat/v3.2/shareable.html?configUrl=https://files.bpcontent.cloud/2025/09/22/04/20250922045342-KAHFNW1I.json"
          style={{
            width: '100%',
            height: 'calc(100% - 60px)', // Adjust height to account for the header
            border: 'none',
          }}
          title="Botpress Chatbot"
        ></iframe>
      </div>

      {/* The Floating Chat Icon */}
      {/* It's hidden when the chat panel is open */}
      <button
        onClick={toggleChatbot}
        className={`
          fixed bottom-8 right-8 bg-pink-600 text-white p-4 rounded-full shadow-lg
          hover:bg-pink-700 transition-all duration-300 z-50
          ${isOpen ? 'opacity-0 scale-0' : 'opacity-100 scale-100'} // Hide/show with a nice effect
        `}
        aria-label="Open chat"
      >
        {/* Chat Icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-8 w-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
      </button>
    </>
  );
}

export default Chatbot;