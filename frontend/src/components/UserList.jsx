const formatLastSeen = (lastSeen) => {
  if (!lastSeen) return 'Recently';
  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    month: 'short',
    day: 'numeric'
  }).format(new Date(lastSeen));
};

const UserList = ({ users, activeUserId, onSelect }) => (
  <div className="h-full overflow-y-auto">
    {users.length === 0 ? (
      <div className="px-5 py-10 text-center text-sm text-slate-500">No other users yet.</div>
    ) : (
      users.map((user) => {
        const isActive = activeUserId === user._id;
        return (
          <button
            key={user._id}
            type="button"
            onClick={() => onSelect(user)}
            className={`flex w-full items-center gap-3 border-b border-slate-100 px-4 py-4 text-left transition ${
              isActive ? 'bg-teal-50' : 'hover:bg-slate-50'
            }`}
          >
            <div className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-accent text-base font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
              <span
                className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white ${
                  user.isOnline ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate font-semibold text-slate-900">{user.name}</p>
                <span className="shrink-0 text-xs text-slate-400">
                  {user.isOnline ? 'Online' : formatLastSeen(user.lastSeen)}
                </span>
              </div>
              <p className="truncate text-sm text-slate-500">{user.email}</p>
            </div>
          </button>
        );
      })
    )}
  </div>
);

export default UserList;
