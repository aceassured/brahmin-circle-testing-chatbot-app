// src/components/HomePage.jsx

import React from 'react';

function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-pink-600">
          Brahmin Circle Matrimony
        </h1>
        <p className="mt-4 text-lg text-gray-700">
          Find your soulmate within the community.
        </p>
        <p className="mt-2 text-gray-500">
          This is where the main content of your dashboard or homepage will go.
        </p>
        <button className="mt-8 px-6 py-3 bg-pink-600 text-white font-semibold rounded-lg shadow-md hover:bg-pink-700 transition-colors">
          Get Started
        </button>
      </div>
    </div>
  );
}

export default HomePage;