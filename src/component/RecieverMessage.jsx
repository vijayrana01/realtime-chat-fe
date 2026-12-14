export default function ReceiverMessage({ msg, selectedUser }) {
  const initials = (name) =>
    name?.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "?";

  return (
    <div className="flex items-end gap-2">
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium shrink-0 overflow-hidden"
        style={{ background: "var(--raised)", color: "var(--text)" }}
      >
        {selectedUser?.image ? (
          <img src={selectedUser.image} className="w-full h-full rounded-full object-cover" alt={selectedUser?.userName} />
        ) : (
          initials(selectedUser?.userName)
        )}
      </div>

      <div className="flex flex-col items-start max-w-[68%]">
        <div
          className="px-4 py-2 text-sm leading-relaxed rounded-2xl rounded-bl-md break-words"
          style={{
            background: "var(--raised)",
            border: "1px solid var(--line)",
            color: "var(--text)",
          }}
        >
          {msg?.image && (
            <img src={msg.image} className="max-w-52 max-h-52 w-full rounded-xl mb-2 block object-cover cursor-pointer" alt="attachment" />
          )}
          {msg?.message}
        </div>
        <span className="text-xs tabular-nums mt-1 px-0.5" style={{ color: "var(--muted)" }}>
          {msg.time || new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    </div>
  );
}