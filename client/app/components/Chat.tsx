'use client';
import React, {useState, useRef, useEffect} from 'react'
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import Markdown from 'react-markdown'

interface Messages {
  role: 'assistant' | 'user';
  content?: string;
}

const Chat = () => {
  const [message, setMessage] = useState<string>('');
  const [messages, setMessages] = useState<Messages[]>([{ role: 'assistant', content: 'Hello! How can I assist you today?' }, { role: 'user', content: 'Hi! I have uploaded a PDF document. Can you help me summarize it?' }]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    setMessages([...messages, { role: 'user', content: message }]);
    setMessage('');
    const response = await fetch('http://localhost:5000/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: message }),
    });


    const data = await response.json();
    setMessages((prevMessages) => [...prevMessages, { role: 'assistant', content: data.chatResult }]);
    console.log(data.chatResult);
  }

  return (
    <div className='flex w-full h-screen'>
      <div className='w-full flex flex-col'>
        <div className='flex-1 overflow-y-auto p-4 mb-20 scrollbar-hide'>
          <style>{`
            .scrollbar-hide::-webkit-scrollbar {
              display: none;
            }
            .scrollbar-hide {
              -ms-overflow-style: none;
              scrollbar-width: none;
            }
          `}</style>
          <div className='flex flex-col'>
            {messages.map((msg, index) => (
                <div key={index} className={`my-2 p-2 rounded text-black w-fit ${msg.role === 'user' ? 'bg-gray-200 ml-auto' : 'bg-blue-400'}`}>
                    <Markdown>{msg.content}</Markdown>
                </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
        <div className='fixed bottom-4 flex gap-4 pl-4 pb-1'>
          <Input placeholder="Type your Query..." value={message} onChange={(e) => setMessage(e.target.value)} />
          <Button onClick={handleSend} disabled={message.trim() === ''} className='cursor-pointer' variant="outline">Send</Button>
        </div>
      </div>
    </div>
  )
}

export default Chat