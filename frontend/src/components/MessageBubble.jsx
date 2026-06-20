const MessageBubble = ({ message, mine }) => {
  const time = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(message.timestamp || message.createdAt));

  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[82%] rounded-2xl px-4 py-2 shadow-sm md:max-w-[64%] ${
          mine
            ? 'rounded-br-sm bg-brand text-white'
            : 'rounded-bl-sm border border-slate-200 bg-white text-slate-900'
        }`}
      >
        <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.message}</p>
        <p className={`mt-1 text-right text-[11px] ${mine ? 'text-teal-50' : 'text-slate-400'}`}>
          {time}
        </p>
      </div>
    </div>
  );
};

export default MessageBubble;
