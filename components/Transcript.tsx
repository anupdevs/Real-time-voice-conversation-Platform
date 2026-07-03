import React, { useEffect, useRef } from 'react';
import { Mic } from 'lucide-react';
import { Messages } from '@/types';

interface TranscriptProps {
    messages: Messages[];
    currentMessage?: string;
    currentUserMessage?: string;
}

const Transcript = ({ messages, currentMessage, currentUserMessage }: TranscriptProps) => {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, currentMessage, currentUserMessage]);

    const isEmpty = messages.length === 0 && !currentMessage && !currentUserMessage;

    return (
        <div className="transcript-container h-full min-h-[400px]">
            {isEmpty ? (
                <div className="transcript-empty">
                    <Mic className="w-12 h-12 text-[#8b7355] mb-4 animate-pulse" />
                    <h3 className="transcript-empty-text">No conversation yet</h3>
                    <p className="transcript-empty-hint">
                        Click the mic button above to start a voice conversation.
                    </p>
                </div>
            ) : (
                <div className="transcript-messages">
                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`transcript-message ${
                                msg.role === 'user'
                                    ? 'transcript-message-user'
                                    : 'transcript-message-assistant'
                            }`}
                        >
                            <div
                                className={`transcript-bubble ${
                                    msg.role === 'user'
                                        ? 'transcript-bubble-user'
                                        : 'transcript-bubble-assistant'
                                }`}
                            >
                                {msg.content}
                            </div>
                        </div>
                    ))}

                    {/* Active streaming user message */}
                    {currentUserMessage && (
                        <div className="transcript-message transcript-message-user">
                            <div className="transcript-bubble transcript-bubble-user">
                                {currentUserMessage}
                                <span className="transcript-cursor bg-current" />
                            </div>
                        </div>
                    )}

                    {/* Active streaming AI assistant message */}
                    {currentMessage && (
                        <div className="transcript-message transcript-message-assistant">
                            <div className="transcript-bubble transcript-bubble-assistant">
                                {currentMessage}
                                <span className="transcript-cursor bg-current" />
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>
            )}
        </div>
    );
};

export default Transcript;