import { Check, CheckCheck } from "lucide-react";

export default function SenderMessage({ msg, userData }) {
  const initials = (name) =>
    name
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?";

  // sent: one grey tick, delivered: two grey ticks, seen: two blue ticks
  const status = msg?.status || "sent";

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
          {status === "sent" ? (
            <Check size={16} strokeWidth={2} style={{ color: "var(--muted)" }} aria-label="Sent" />
          ) : (
            <CheckCheck
              size={16}
              strokeWidth={2}
              style={{ color: status === "seen" ? "var(--seen)" : "var(--muted)" }}
              aria-label={status === "seen" ? "Seen" : "Delivered"}
            />
          )}
        </div>
      </div>
    </div>
  );
}
