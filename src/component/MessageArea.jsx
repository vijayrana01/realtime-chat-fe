import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setSelectedUser,
  updateLastMessage,
  incrementUnread,
} from "../Redux/userSlice";
import EmojiPicker from "emoji-picker-react";
import { ChevronLeft, ImagePlus, Info, Loader2, Phone, SendHorizontal, Smile, Video, X } from "lucide-react";
import ReceiverMessage from "./RecieverMessage";
import SenderMessage from "./SenderMessage";
import axios from "axios";
import { addMessage, updateStatus } from "../Redux/messagesSlice";

const TYPING_IDLE_MS = 2000; // stop "typing" after this long without a keystroke

export default function MessageArea() {
  const [emojisOpen, setEmojisOpen] = useState(false);
  const [text, setText] = useState("");
  const [frontEndImage, setFrontEndImage] = useState(null);
  const [backEndImage, setBackEndImage] = useState(null);
  const [sending, setSending] = useState(false);
  const [typingFrom, setTypingFrom] = useState(null); // user id currently typing to me

  const { messages } = useSelector((state) => state.message);
  const { selectedUser, userData, onlineUser, socket } = useSelector(
    (state) => state.user,
  );
  const isOnline = onlineUser?.includes(selectedUser?._id);
  const isTyping = !!selectedUser && typingFrom === String(selectedUser._id);

  const bottomRef = useRef();
  const fileInputRef = useRef();
  const typingTimer = useRef(null); // my own idle timer
  const amTyping = useRef(false);
  const theirTypingTimer = useRef(null); // safety clear if stopTyping never arrives
  const dispatch = useDispatch();
  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Opening a chat marks everything from that person as seen
  useEffect(() => {
    if (socket && selectedUser?._id) socket.emit("markSeen", { senderId: selectedUser._id });
  }, [socket, selectedUser?._id]);

  useEffect(() => {
    if (!socket) return;

    const onNewMessage = (mess) => {
      const senderId = String(mess.sender?._id ?? mess.sender);
      const receiverId = String(mess.receiver?._id ?? mess.receiver);
      const isMine = senderId === String(userData?._id);
      const otherUserId = isMine ? receiverId : senderId;
      const inOpenChat = otherUserId === String(selectedUser?._id);

      // Only the open chat shows it; addMessage drops the HTTP/socket duplicate
      if (inOpenChat) dispatch(addMessage(mess));

      if (!isMine) {
        setTypingFrom((t) => (t === senderId ? null : t));
        dispatch(updateLastMessage({ senderId, message: mess.message }));
        if (inOpenChat) socket.emit("markSeen", { senderId });
        else dispatch(incrementUnread({ senderId }));
      }
    };
    const onDelivered = ({ receiverId }) =>
      dispatch(updateStatus({ receiverId, status: "delivered" }));
    const onSeen = ({ receiverId }) =>
      dispatch(updateStatus({ receiverId, status: "seen" }));
    const onTyping = ({ from }) => {
      setTypingFrom(String(from));
      clearTimeout(theirTypingTimer.current);
      theirTypingTimer.current = setTimeout(() => setTypingFrom(null), 5000);
    };
    const onStopTyping = ({ from }) =>
      setTypingFrom((t) => (t === String(from) ? null : t));

    socket.on("newMessage", onNewMessage);
    socket.on("messagesDelivered", onDelivered);
    socket.on("messagesSeen", onSeen);
    socket.on("typing", onTyping);
    socket.on("stopTyping", onStopTyping);
    return () => {
      socket.off("newMessage", onNewMessage);
      socket.off("messagesDelivered", onDelivered);
      socket.off("messagesSeen", onSeen);
      socket.off("typing", onTyping);
      socket.off("stopTyping", onStopTyping);
    };
  }, [socket, selectedUser, userData, dispatch]);

  const stopTyping = (to = selectedUser?._id) => {
    clearTimeout(typingTimer.current);
    if (amTyping.current && socket && to) socket.emit("stopTyping", { to });
    amTyping.current = false;
  };

  // Leaving a chat tells that person I stopped typing
  // (their indicator only shows for the open chat, so no reset needed here)
  useEffect(() => {
    const to = selectedUser?._id;
    return () => stopTyping(to);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUser?._id]);

  const handleTextChange = (e) => {
    setText(e.target.value);
    if (!socket || !selectedUser?._id) return;
    if (!e.target.value) return stopTyping();
    if (!amTyping.current) {
      amTyping.current = true;
      socket.emit("typing", { to: selectedUser._id });
    }
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(stopTyping, TYPING_IDLE_MS);
  };

  const handleSend = async () => {
    if (!text.trim() && !backEndImage) return;
    stopTyping();
    setSending(true);
    try {
      const formData = new FormData();
      formData.append("text", text);
      if (backEndImage) formData.append("image", backEndImage);
      const result = await axios.post(
        `${API_URL}/api/message/send/${selectedUser._id}`,
        formData,
        { withCredentials: true },
      );
      dispatch(addMessage(result.data.message));
      setText("");
      setBackEndImage(null);
      setFrontEndImage(null);
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBackEndImage(file);
    setFrontEndImage(URL.createObjectURL(file));
    e.target.value = "";
  };

  const onEmojiClick = (emojiData) => {
    setText((prev) => prev + emojiData.emoji);
    setEmojisOpen(false);
  };

  const initials = (name) =>
    name
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?";

  if (!selectedUser) {
    return (
      <div
        className="hidden lg:flex lg:flex-1 h-full flex-col items-center justify-center gap-4"
        style={{
          background:
            "var(--bg)",
        }}
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{
            background: "var(--raised)",
            border: "1px solid var(--line)",
          }}
        >
          <svg
            className="w-7 h-7"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            style={{ color: "var(--muted)" }}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-base font-medium" style={{ color: "var(--text)" }}>
            No chat open
          </p>
          <p
            className="text-xs mt-1"
            style={{ color: "var(--muted)" }}
          >
            Pick a friend from the list to start talking
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full lg:flex-1 h-full flex flex-col"
      style={{
        background: "var(--bg)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 lg:px-6 h-16 shrink-0 border-b"
        style={{ borderColor: "var(--line)" }}
      >
        <button
          onClick={() => dispatch(setSelectedUser(null))}
          className="lg:hidden w-9 h-9 -ml-2 flex items-center justify-center rounded-lg transition-colors shrink-0 text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--card)]"
          aria-label="Back"
        >
          <ChevronLeft size={20} strokeWidth={1.5} />
        </button>

        <div className="relative shrink-0">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium overflow-hidden"
            style={{ background: "var(--raised)", color: "var(--text)" }}
          >
            {selectedUser?.image ? (
              <img
                src={selectedUser.image}
                alt={selectedUser?.userName}
                className="w-full h-full object-cover"
              />
            ) : (
              initials(selectedUser?.userName)
            )}
          </div>
          {isOnline && (
            <span
              className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2"
              style={{ background: "var(--online)", borderColor: "var(--bg)" }}
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>
            {selectedUser?.name || selectedUser?.userName || "Unknown"}
          </p>
          <p
            className="text-xs flex items-center gap-1.5 mt-0.5"
            style={{ color: isTyping ? "var(--accent-text)" : isOnline ? "var(--text-2)" : "var(--muted)" }}
          >
            {isOnline && !isTyping && (
              <span className="w-2 h-2 rounded-full" style={{ background: "var(--online)" }} />
            )}
            {isTyping ? "typing…" : isOnline ? "Online" : "Offline"}
          </p>
        </div>

        <div className="flex items-center gap-1">
          {[
            { label: "Call", Icon: Phone },
            { label: "Video call", Icon: Video },
            { label: "Info", Icon: Info },
          ].map(({ label, Icon }) => (
            <button
              key={label}
              aria-label={label}
              title={label}
              className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--card)]"
            >
              <Icon size={18} strokeWidth={1.5} />
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto px-4 lg:px-6 py-6 flex flex-col scrollbar-thin"
        style={{ scrollbarColor: "var(--line-strong) transparent" }}
      >
        <div className="w-full max-w-3xl mx-auto flex-1 flex flex-col gap-2">
        {messages?.length === 0 && !isTyping && (
          <div className="m-auto text-center">
            <p className="text-sm" style={{ color: "var(--text-2)" }}>
              No messages yet
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
              Say hello to {selectedUser?.name || selectedUser?.userName}
            </p>
          </div>
        )}
        {messages?.map((msg, i) => {
          const isMe =
            msg.sender === userData?._id || msg.sender?._id === userData?._id;
          return isMe ? (
            <SenderMessage key={msg._id || i} msg={msg} userData={userData} />
          ) : (
            <ReceiverMessage
              key={msg._id || i}
              msg={msg}
              selectedUser={selectedUser}
            />
          );
        })}
        {isTyping && (
          <div className="flex items-end gap-2" aria-live="polite">
            <div className="w-8 shrink-0" />
            <div
              className="flex items-center gap-1 px-4 h-9 rounded-2xl rounded-bl-md"
              style={{ background: "var(--raised)", border: "1px solid var(--line)" }}
              aria-label={`${selectedUser?.name || selectedUser?.userName} is typing`}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="typing-dot w-1.5 h-1.5 rounded-full"
                  style={{ background: "var(--muted)", animationDelay: `${i * 160}ms` }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
        </div>
      </div>

      {/* Composer */}
      <div className="w-full max-w-3xl mx-auto px-4 lg:px-6 pb-4 lg:pb-6 pt-2 shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageChange}
        />

        <div
          className="relative rounded-2xl border transition-colors focus-within:border-[var(--line-strong)]"
          style={{ background: "var(--card)", borderColor: "var(--line)" }}
        >
          {emojisOpen && (
            <div className="absolute bottom-full right-0 mb-2 z-50">
              <EmojiPicker
                width={300}
                height={360}
                onEmojiClick={onEmojiClick}
                theme="light"
              />
            </div>
          )}

          {frontEndImage && (
            <div className="flex items-center gap-3 px-3 pt-3">
              <div className="relative w-16 h-16 shrink-0">
                <img
                  src={frontEndImage}
                  alt="Attachment preview"
                  className="w-full h-full object-cover rounded-lg"
                  style={{ border: "1px solid var(--line)" }}
                />
                <button
                  onClick={() => {
                    setBackEndImage(null);
                    setFrontEndImage(null);
                  }}
                  className="absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ background: "var(--raised)", color: "var(--text)", border: "1px solid var(--line-strong)" }}
                  aria-label="Remove image"
                >
                  <X size={12} strokeWidth={2} />
                </button>
              </div>
              <p className="text-xs" style={{ color: "var(--muted)" }}>
                Image attached
              </p>
            </div>
          )}

          <div className="flex items-center gap-1 p-2">
            <button
              onClick={() => fileInputRef.current.click()}
              className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center transition-colors text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)]"
              aria-label="Attach image"
              title="Attach image"
            >
              <ImagePlus size={18} strokeWidth={1.5} />
            </button>

            <input
              value={text}
              onChange={handleTextChange}
              onBlur={() => stopTyping()}
              onKeyDown={handleKey}
              placeholder={`Message ${selectedUser?.name || selectedUser?.userName || ""}`.trim()}
              className="flex-1 min-w-0 h-9 px-2 bg-transparent text-sm outline-none border-none placeholder:text-[var(--muted)]"
              style={{ color: "var(--text)" }}
            />

            <button
              onClick={() => setEmojisOpen((o) => !o)}
              className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center transition-colors hover:text-[var(--text)] hover:bg-[var(--raised)]"
              style={{ color: emojisOpen ? "var(--text)" : "var(--muted)" }}
              aria-label="Emoji"
              title="Emoji"
            >
              <Smile size={18} strokeWidth={1.5} />
            </button>

            <button
              onClick={handleSend}
              disabled={(!text.trim() && !backEndImage) || sending}
              className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center transition-[transform,opacity] duration-100 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
              aria-label="Send"
              title="Send"
            >
              {sending ? (
                <Loader2 size={16} strokeWidth={2} className="animate-spin" />
              ) : (
                <SendHorizontal size={16} strokeWidth={2} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
