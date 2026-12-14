export default function SenderMessage({ msg, userData }) {
  const initials = (name) =>
    name
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?";

  const isRead = msg?.isRead;

  return (
    <div className="flex items-end gap-2 flex-row-reverse">
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium shrink-0 overflow-hidden"
        style={{ background: "var(--raised)", color: "var(--text-2)" }}
      >
        {userData?.image ? (
          <img
            src={userData.image}
            className="w-full h-full rounded-full object-cover"
            alt={userData?.userName}
          />
        ) : (
          initials(userData?.userName)
        )}
      </div>

      <div className="flex flex-col items-end max-w-[68%]">
        <div
          className="px-4 py-2 text-sm leading-relaxed rounded-2xl rounded-br-md break-words"
          style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
        >
          {msg?.image && (
            <img
              src={msg.image}
              className="max-w-52 max-h-52 w-full rounded-xl mb-2 block object-cover cursor-pointer"
              alt="attachment"
            />
          )}
          {msg?.message}
        </div>

        <div className="flex items-center gap-1 mt-1 px-0.5">
          <span
            className="text-xs tabular-nums"
            style={{ color: "var(--muted)" }}
          >
            {msg?.time ||
              new Date(msg?.createdAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
          </span>
          <svg
            className="w-3.5 h-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isRead ? "var(--accent)" : "var(--muted)"}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 12l5 5L20 6" />
            <path d="M9 17l5-5" />
          </svg>
        </div>
      </div>
    </div>
  );
}
