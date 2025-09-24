import React, { useEffect, useState } from 'react';

export default function Backup() {
    // Prefilled sample questions
    const [open, setOpen] = useState(false);
    const [botLoaded, setBotLoaded] = useState(false); // Track bot readiness
    const [iframeRef, setIframeRef] = useState(null);

    // Prefilled sample questions
    const sampleQuestions = [
        "Show me profiles from Hyderabad",
        "Find Brahmin Iyer matches",
        "Show unmarried profiles aged 25-30",
        "Find profiles with vegetarian food habits",
        "Show matches working in IT sector",
        "Suggest profiles with hobbies like reading and music"
    ];

    const [messageQueue, setMessageQueue] = useState([]);

    // Updated function to send messages to Botpress using postMessage
    const sendQuestionToBot = async (question) => {
        try {
            if (!iframeRef) {
                console.warn('Iframe not loaded yet, queuing message');
                setMessageQueue(prev => [...prev, question]);
                return;
            }

            // Method 1: Using postMessage API (most reliable for cross-origin iframes)
            const message = {
                type: 'message',
                text: question,
                userId: 'user_' + Date.now()
            };

            // Try multiple message formats that Botpress might recognize
            const messageFormats = [
                { type: 'webchat', payload: { text: question, type: 'text' } },
                { type: 'proactive-trigger', payload: { text: question } },
                { type: 'message', payload: { text: question } },
                { event: 'webchat:trigger', data: { text: question } },
                { action: 'send', message: question },
                message
            ];

            // Send multiple format attempts
            messageFormats.forEach(format => {
                iframeRef.contentWindow.postMessage(format, '*');
            });

            // Also try the window.botpressWebChat method if available
            setTimeout(() => {
                if (window.botpressWebChat) {
                    try {
                        window.botpressWebChat.sendEvent({
                            type: "proactive-trigger",
                            channel: "web",
                            payload: { text: question }
                        });
                    } catch (e) {
                        console.log('botpressWebChat method failed:', e);
                    }
                }
            }, 100);

        } catch (error) {
            console.error('Failed to send question to bot:', error);
            // Fallback: add to queue for retry
            setMessageQueue(prev => [...prev, question]);
        }
    };

    // Listen for messages from the iframe to detect when bot is ready
    useEffect(() => {
        const handleMessage = (event) => {
            // Accept messages from botpress domain
            if (event.origin.includes('botpress') || event.origin.includes('bpcontent')) {
                if (event.data.type === 'ready' || event.data.type === 'webchat:ready') {
                    setBotLoaded(true);
                }
            }
        };

        window.addEventListener('message', handleMessage);

        return () => {
            window.removeEventListener('message', handleMessage);
        };
    }, []);

    // Process queued messages when bot becomes ready
    useEffect(() => {
        if (botLoaded && messageQueue.length > 0) {
            const processQueue = async () => {
                for (const question of messageQueue) {
                    await sendQuestionToBot(question);
                    // Small delay between messages
                    await new Promise(resolve => setTimeout(resolve, 200));
                }
                setMessageQueue([]);
            };
            processQueue();
        }
    }, [botLoaded]);

    // Handle iframe load
    const handleIframeLoad = (iframe) => {
        setIframeRef(iframe);
        setBotLoaded(true); // Assume ready when loaded

        // Try to detect when the chatbot is fully initialized
        setTimeout(() => {
            if (iframe && iframe.contentWindow) {
                iframe.contentWindow.postMessage({ type: 'ping' }, '*');
            }
        }, 2000);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">BC</div>
                        <div>
                            <h1 className="text-xl font-semibold">Brahmin Circle</h1>
                            <p className="text-sm text-gray-500">Matrimony &amp; community matches</p>
                        </div>
                    </div>

                    <nav className="space-x-4 text-sm text-gray-600 hidden md:flex">
                        <a href="#" className="hover:text-indigo-600">Home</a>
                        <a href="#" className="hover:text-indigo-600">Profiles</a>
                        <a href="#" className="hover:text-indigo-600">About</a>
                        <a href="#" className="hover:text-indigo-600">Contact</a>
                    </nav>
                </div>
            </header>

            {/* Main content / dashboard */}
            <main className="max-w-7xl mx-auto p-4">
                <section className="bg-white rounded-2xl shadow p-6 mb-6">
                    <div className="md:flex md:items-center md:justify-between">
                        <div>
                            <h2 className="text-2xl font-bold">Find meaningful matches within the Brahmin community</h2>
                            <p className="mt-2 text-gray-600">Brahmin Circle brings together verified profiles, curated matches, and community events.</p>
                            <div className="mt-4 flex gap-3">
                                <button className="px-4 py-2 rounded-lg bg-indigo-600 text-white">Get Started</button>
                                <button className="px-4 py-2 rounded-lg border">How it Works</button>
                            </div>
                        </div>

                        <div className="mt-6 md:mt-0 md:ml-6 md:w-1/3">
                            <img src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=600" alt="community" className="rounded-lg object-cover w-full h-40" />
                        </div>
                    </div>
                </section>

                <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <article key={i} className="bg-white rounded-xl p-4 shadow">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">P{i + 1}</div>
                                <div>
                                    <h3 className="font-semibold">Name {i + 1}, Age {25 + i}</h3>
                                    <p className="text-sm text-gray-500">Location: Hyderabad | Profession: Engineer</p>
                                </div>
                            </div>
                            <p className="mt-3 text-sm text-gray-600">Short biodata — family background, education, and interests. Connect if you're interested.</p>
                            <div className="mt-3 flex gap-2">
                                <button className="px-3 py-1 rounded-md bg-indigo-600 text-white text-sm">Message</button>
                                <button className="px-3 py-1 rounded-md border text-sm">View</button>
                            </div>
                        </article>
                    ))}
                </section>
            </main>

            {/* Floating chat icon */}
            <button
                aria-label={open ? 'Close chat' : 'Open chat'}
                onClick={() => setOpen(!open)}
                className="fixed right-6 bottom-6 z-50 w-14 h-14 rounded-full bg-indigo-600 text-white shadow-lg flex items-center justify-center focus:outline-none transition-transform hover:scale-105"
            >
                <svg className="" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width={28} height={28}>
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
            </button>

            {/* Chat panel */}
            <aside
                className={`fixed top-0 right-0 h-screen bg-white shadow-2xl z-50 transform transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'} w-full md:w-3/5`}
                role="dialog"
                aria-modal="true"
                aria-hidden={!open}
            >
                <div className="flex items-center justify-between px-4 py-3 border-b">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">B</div>
                        <div>
                            <div className="font-semibold">Brahmin Circle Chat</div>
                            <div className="text-xs text-gray-500">Need help? Ask our bot.</div>
                        </div>
                    </div>

                    <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded">
                        ✕
                    </button>
                </div>

                {/* Chatbot iframe */}
                <div className="h-[calc(100vh-140px)]">
                    <iframe
                        ref={handleIframeLoad}
                        src="https://cdn.botpress.cloud/webchat/v3.2/shareable.html?configUrl=https://files.bpcontent.cloud/2025/09/22/04/20250922045342-KAHFNW1I.json"
                        title="Botpress Chatbot"
                        className="w-full h-full border-0"
                        allow="microphone; autoplay; encrypted-media"
                        onLoad={(e) => handleIframeLoad(e.target)}
                    />
                </div>

                {/* Prefilled question buttons */}
                <div className="border-t px-4 py-3 bg-gray-50 flex flex-wrap gap-2">
                    {sampleQuestions.map((q, i) => (
                        <button
                            key={i}
                            onClick={() => {
                                console.log('Sending question:', q);
                                sendQuestionToBot(q);
                            }}
                            className="px-3 py-1 text-sm rounded-lg transition bg-indigo-100 hover:bg-indigo-200 text-indigo-700"
                        >
                            {q}
                        </button>
                    ))}
                </div>
            </aside>
        </div>
    );
}