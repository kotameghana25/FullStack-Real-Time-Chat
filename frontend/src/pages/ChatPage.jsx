import { useEffect, useMemo, useState } from 'react';
import ChatWindow from '../components/ChatWindow.jsx';
import UserList from '../components/UserList.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../hooks/useSocket.js';
import { authService } from '../services/authService.js';
import { messageService } from '../services/messageService.js';

const ChatPage = () => {
  const { user, token, logout } = useAuth();
  const { socket, connected } = useSocket(token);
  const [users, setUsers] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUserId, setTypingUserId] = useState(null);
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    const loadUsers = async () => {
      const data = await authService.users();
      setUsers(data.users);
    };

    loadUsers();
  }, []);

  useEffect(() => {
    if (!activeUser) return;

    const loadConversation = async () => {
      setLoadingMessages(true);
      const data = await messageService.conversation(activeUser._id);
      setMessages(data.messages);
      setActiveUser(data.user);
      setLoadingMessages(false);
    };

    loadConversation();
  }, [activeUser?._id]);

  useEffect(() => {
    if (!socket) return undefined;

    const receiveMessage = (message) => {
      const belongsToOpenChat =
        activeUser &&
        (String(message.senderId) === String(activeUser._id) ||
          String(message.receiverId) === String(activeUser._id));

      if (belongsToOpenChat) {
        setMessages((current) =>
          current.some((item) => item._id === message._id) ? current : [...current, message]
        );
      }
    };

    const updateUserStatus = ({ userId, isOnline, lastSeen }) => {
      setUsers((current) =>
        current.map((item) => (item._id === userId ? { ...item, isOnline, lastSeen } : item))
      );
      setActiveUser((current) =>
        current?._id === userId ? { ...current, isOnline, lastSeen } : current
      );
    };

    const handleTyping = ({ senderId, isTyping }) => {
      setTypingUserId(isTyping ? senderId : null);
    };

    socket.on('receive_message', receiveMessage);
    socket.on('user_status', updateUserStatus);
    socket.on('typing', handleTyping);

    return () => {
      socket.off('receive_message', receiveMessage);
      socket.off('user_status', updateUserStatus);
      socket.off('typing', handleTyping);
    };
  }, [socket, activeUser]);

  useEffect(() => {
    if (socket && activeUser) {
      socket.emit('join_room', { receiverId: activeUser._id });
    }
  }, [socket, activeUser]);

  const sortedUsers = useMemo(
    () => [...users].sort((a, b) => Number(b.isOnline) - Number(a.isOnline) || a.name.localeCompare(b.name)),
    [users]
  );

  const handleSend = (text) => {
    if (!socket || !activeUser) return;

    socket.emit('send_message', { receiverId: activeUser._id, message: text }, (response) => {
      if (!response?.ok) {
        console.error(response?.error || 'Message failed');
      }
    });
  };

  const handleTyping = (isTyping) => {
    if (!socket || !activeUser) return;
    socket.emit('typing', { receiverId: activeUser._id, isTyping });
  };

  return (
    <main className="h-screen bg-surface p-0 text-ink md:p-4">
      <div className="mx-auto grid h-full max-w-7xl overflow-hidden bg-white shadow-soft md:rounded-2xl md:border md:border-slate-200 lg:grid-cols-[360px_1fr]">
        <aside className="flex min-h-0 flex-col border-r border-slate-200 bg-white">
          <header className="border-b border-slate-200 px-5 py-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand">PulseChat</p>
                <h1 className="text-xl font-bold text-slate-900">{user.name}</h1>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Logout
              </button>
            </div>
          </header>
          <UserList users={sortedUsers} activeUserId={activeUser?._id} onSelect={setActiveUser} />
        </aside>

        <div className="hidden min-h-0 lg:block">
          {loadingMessages ? (
            <div className="grid h-full place-items-center bg-slate-50">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-brand" />
            </div>
          ) : (
            <ChatWindow
              activeUser={activeUser}
              currentUser={user}
              messages={messages}
              onSend={handleSend}
              onTyping={handleTyping}
              typingUserId={typingUserId}
              connected={connected}
            />
          )}
        </div>

        {activeUser ? (
          <div className="fixed inset-0 z-10 bg-white lg:hidden">
            <div className="flex h-full flex-col">
              <button
                type="button"
                onClick={() => setActiveUser(null)}
                className="border-b border-slate-200 px-4 py-3 text-left text-sm font-bold text-brand"
              >
                Back to chats
              </button>
              <ChatWindow
                activeUser={activeUser}
                currentUser={user}
                messages={messages}
                onSend={handleSend}
                onTyping={handleTyping}
                typingUserId={typingUserId}
                connected={connected}
              />
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
};

export default ChatPage;
