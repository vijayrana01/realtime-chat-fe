import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X } from "lucide-react";
import { resetUnread, setSelectedUser } from "../Redux/userSlice";

const TOAST_MS = 5000;
const MAX_TOASTS = 3;

const initials = (name) =>
  name?.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "?";

const preview = (msg) => msg.message?.trim() || (msg.image ? "Sent a photo" : "New message");

// Tells you about incoming messages you aren't looking at:
// an in-app card for chats that aren't open, and a system notification while the tab is in the background.
export default function MessageNotifier() {
  const dispatch = useDispatch();
  const { socket, userData, selectedUser, otherUsers } = useSelector((state) => state.user);
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  // Read the latest values inside the socket handler without re-subscribing on every change
  const latest = useRef({});
  useEffect(() => {
    latest.current = { userData, selectedUser, otherUsers };
  }, [userData, selectedUser, otherUsers]);

  // Browsers only ask for notification permission after a user gesture: ask on the first click
  useEffect(() => {
    if (!("Notification" in window) || Notification.permission !== "default") return;
    const ask = () => Notification.requestPermission().catch(() => {});
    window.addEventListener("pointerdown", ask, { once: true });
    return () => window.removeEventListener("pointerdown", ask);
  }, []);

  // Unread total in the tab title, so a background tab shows "(3) nexTalk"
  useEffect(() => {
    const unread = (otherUsers || []).reduce((n, u) => n + (u.unread || 0), 0);
    document.title = unread ? `(${unread}) nexTalk` : "nexTalk";
  }, [otherUsers]);

  const dismiss = (id) => {
    clearTimeout(timers.current[id]);
    delete timers.current[id];
    setToasts((list) => list.filter((t) => t.id !== id));
  };

  const openChat = (friend) => {
    if (!friend) return;
    dispatch(setSelectedUser(friend));
    dispatch(resetUnread({ userId: friend._id }));
  };

  useEffect(() => {
    if (!socket) return;

    const onNewMessage = (msg) => {
      const { userData, selectedUser, otherUsers } = latest.current;
      const senderId = String(msg.sender?._id ?? msg.sender);
      if (senderId === String(userData?._id)) return; // my own message echoed back

      const friend = (otherUsers || []).find((u) => String(u._id) === senderId);
      const name = friend?.name || friend?.userName || "New message";
      const body = preview(msg);
      const chatIsOpen = String(selectedUser?._id) === senderId;
      const tabInBackground = document.hidden || !document.hasFocus();

      if (tabInBackground && "Notification" in window && Notification.permission === "granted") {
        const n = new Notification(name, {
          body,
          icon: friend?.image || "/favicon.svg",
          tag: `nextalk-${senderId}`, // one notification per person, replaced by the newest
        });
        n.onclick = () => {
          window.focus();
          openChat(friend);
          n.close();
        };
      }

      if (chatIsOpen && !tabInBackground) return; // they're reading it already

      const id = senderId; // one card per person, updated with the newest message
      clearTimeout(timers.current[id]);
      timers.current[id] = setTimeout(() => dismiss(id), TOAST_MS);
      setToasts((list) => {
        const prev = list.find((t) => t.id === id);
        const card = { id, friend, name, body, count: (prev?.count || 0) + 1 };
        return [card, ...list.filter((t) => t.id !== id)].slice(0, MAX_TOASTS);
      });
    };

    socket.on("newMessage", onNewMessage);
    return () => socket.off("newMessage", onNewMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket]);

  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  if (!toasts.length) return null;

  return (
    <div
      className="fixed top-20 right-4 z-50 flex flex-col gap-2 w-[min(360px,calc(100vw-32px))]"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast-in relative flex items-start gap-3 p-3 pr-10 rounded-xl border cursor-pointer transition-colors hover:bg-[var(--bg)]"
          style={{
            background: "var(--card)",
            borderColor: "var(--line)",
            boxShadow: "0 1px 2px rgba(0,0,0,0.04), 0 12px 32px rgba(0,0,0,0.10)",
          }}
          role="button"
          tabIndex={0}
          onClick={() => {
            openChat(t.friend);
            dismiss(t.id);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              openChat(t.friend);
              dismiss(t.id);
            }
          }}
        >
          <div
            className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-xs font-medium overflow-hidden"
            style={{ background: "var(--raised)", color: "var(--text-2)" }}
          >
            {t.friend?.image ? (
              <img src={t.friend.image} alt="" className="w-full h-full object-cover" />
            ) : (
              initials(t.name)
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>
              {t.name}
              {t.count > 1 && (
                <span className="ml-2 text-xs font-normal tabular-nums" style={{ color: "var(--muted)" }}>
                  {t.count} new
                </span>
              )}
            </p>
            <p className="text-sm truncate mt-0.5" style={{ color: "var(--text-2)" }}>
              {t.body}
            </p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              dismiss(t.id);
            }}
            aria-label="Dismiss"
            className="absolute top-2 right-2 w-7 h-7 rounded-lg flex items-center justify-center transition-colors text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)]"
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>
      ))}
    </div>
  );
}
