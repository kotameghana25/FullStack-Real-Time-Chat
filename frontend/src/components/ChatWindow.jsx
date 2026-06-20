import { useEffect, useRef, useState } from 'react';
import MessageBubble from './MessageBubble.jsx';

const ChatWindow = ({
  activeUser,
  currentUser,
  messages,
  onSend,
  onTyping,
  typingUserId,
  connected
}) => {
  const [text, setText] = useState('');
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeUser?._id]);

  const handleChange = (event) => {
    setText(event.target.value);
    if (!activeUser) return;

    onTyping(true);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => onTyping(false), 900);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
    onTyping(false);
  };

  if (!activeUser) {
    return (
      <section className="grid h-full place-items-center bg-slate-50 px-6 text-center">
        <div>
          <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-white text-2xl shadow-sm">
            PC
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Select a conversation</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            Choose a user from the sidebar to load chat history and start messaging in real time.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="flex h-full flex-col bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-brand to-accent font-bold text-white">
            {activeUser.name.charAt(0).toUpperCase()}
            <span
              className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                activeUser.isOnline ? 'bg-emerald-500' : 'bg-slate-300'
              }`}
            />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">{activeUser.name}</h2>
            <p className="text-xs text-slate-500">
              {typingUserId === activeUser._id ? 'typing...' : activeUser.isOnline ? 'Online' : 'Offline'}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            connected ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}
        >
          {connected ? 'Live' : 'Reconnecting'}
        </span>
      </header>

      <div className="chat-bg flex-1 overflow-y-auto px-4 py-5">
        <div className="mx-auto flex max-w-4xl flex-col gap-3">
          {messages.map((message) => (
            <MessageBubble
              key={message._id}
              message={message}
              mine={String(message.senderId) === String(currentUser._id)}
            />
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="border-t border-slate-200 bg-white p-3">
        <div className="mx-auto flex max-w-4xl items-end gap-3">
          <textarea
            value={text}
            onChange={handleChange}
            rows={1}
            placeholder="Write a message"
            className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-brand focus:bg-white focus:ring-4 focus:ring-teal-100"
          />
          <button
            type="submit"
            className="h-11 rounded-2xl bg-brand px-5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            disabled={!text.trim()}
          >
            Send
          </button>
        </div>
      </form>
    </section>
  );
};

export default ChatWindow;
