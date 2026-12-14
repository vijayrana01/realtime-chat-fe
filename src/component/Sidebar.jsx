import { useState, useEffect, useRef } from "react";
import { LogOut, Search, Settings, SquarePen, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  setOtherUsers,
  setSearchData,
  setSelectedUser,
  setUserData,
  refreshFriends,
  resetUnread,
} from "../Redux/userSlice";

const API = import.meta.env.VITE_API_URL;

const initials = (name) =>
  name
    ?.split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";

const PALETTES = [
  { bg: "var(--raised)", text: "var(--text-2)" },
  { bg: "rgba(122,162,214,0.16)", text: "#3f6aa1" },
  { bg: "rgba(201,160,110,0.16)", text: "#8a6635" },
  { bg: "rgba(214,128,110,0.16)", text: "#a4513f" },
  { bg: "rgba(160,140,200,0.16)", text: "#6b5aa6" },
  { bg: "rgba(140,170,160,0.16)", text: "#4f7a6c" },
];
const colorFor = (id) => PALETTES[(id?.charCodeAt(0) ?? 0) % PALETTES.length];

const formatTime = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
  if (diffDays === 0)
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return date.toLocaleDateString([], { weekday: "short" });
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
};

function Avatar({ id, image, name, online = false }) {
  const palette = colorFor(id);
  return (
    <div className="relative shrink-0">
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-medium overflow-hidden"
        style={{ background: palette.bg, color: palette.text }}
      >
        {image ? (
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover rounded-full"
          />
        ) : (
          initials(name)
        )}
      </div>
      {online && (
        <span
          className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2"
          style={{ background: "var(--online)", borderColor: "var(--bg-deep)" }}
        />
      )}
    </div>
  );
}

export default function Sidebar() {
  const { userData, otherUsers, selectedUser, onlineUser, searchData } =
    useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [mainTab, setMainTab] = useState("chats");
  const searchRef = useRef(null);
  const [friendTab, setFriendTab] = useState("add");
  const [search, setSearch] = useState("");
  const [friendSearch, setFriendSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loadingReq, setLoadingReq] = useState(null);

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const fetchPendingRequests = async () => {
    try {
      const res = await axios.get(`${API}/api/friends/requests`, {
        withCredentials: true,
      });
      setPendingRequests(res.data.requests ?? []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!friendSearch.trim()) {
      setSearchResults([]);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await axios.get(
          `${API}/api/user/search?query=${friendSearch}`,
          { withCredentials: true },
        );
        setSearchResults(res.data.users ?? []);
      } catch (err) {
        console.error(err);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [friendSearch]);

  useEffect(() => {
    if (!search.trim()) {
      dispatch(setSearchData([]));
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await axios.get(`${API}/api/user/search?query=${search}`, {
          withCredentials: true,
        });
        dispatch(setSearchData(res.data.users ?? []));
      } catch (err) {
        console.error(err);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const chatList = search.trim() ? (searchData ?? []) : (otherUsers ?? []);
  const filteredChats = chatList.filter((c) =>
    (c.userName || c.name)?.toLowerCase().includes(search.toLowerCase()),
  );

  const sendFriendRequest = async (userId) => {
    try {
      await axios.post(
        `${API}/api/friends/send/${userId}`,
        {},
        { withCredentials: true },
      );
      setSentRequests((p) => [...p, userId]);
    } catch (err) {
      if (err.response?.data?.message === "Request already sent")
        setSentRequests((p) => [...p, userId]);
    }
  };

  const acceptRequest = async (requestId) => {
    setLoadingReq(requestId);
    try {
      await axios.post(
        `${API}/api/friends/accept/${requestId}`,
        {},
        { withCredentials: true },
      );
      setPendingRequests((p) => p.filter((r) => r._id !== requestId));
      dispatch(refreshFriends());
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingReq(null);
    }
  };

  const declineRequest = async (requestId) => {
    setLoadingReq(requestId);
    try {
      await axios.post(
        `${API}/api/friends/decline/${requestId}`,
        {},
        { withCredentials: true },
      );
      setPendingRequests((p) => p.filter((r) => r._id !== requestId));
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingReq(null);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.get(`${API}/api/auth/logout`, { withCredentials: true });
      dispatch(setUserData(null));
      dispatch(setOtherUsers(null));
      navigate("/login");
    } catch (err) {
      console.error(err);
    }
  };

  const sidebarHidden = selectedUser && mainTab === "chats";
  const myPalette = colorFor(userData?._id);

  return (
    <div
      className={`relative flex flex-col w-full h-full min-h-0 lg:w-72 lg:shrink-0 border-r ${sidebarHidden ? "hidden lg:flex" : "flex"}`}
      style={{
        background: "var(--bg-deep)",
        borderColor: "var(--line)",
      }}
    >
      {/* ── Brand ── */}
      <div className="flex items-center justify-between px-4 h-16 shrink-0">
        <div className="flex items-center gap-2">
          <svg width="20" height="20" viewBox="0 0 16 16" fill="var(--accent)" aria-hidden="true">
            <circle cx="8" cy="3.5" r="1.5" />
            <circle cx="3" cy="8" r="1.5" />
            <circle cx="13" cy="8" r="1.5" />
            <circle cx="5.5" cy="12.5" r="1.5" />
            <circle cx="10.5" cy="12.5" r="1.5" />
          </svg>
          <span className="text-base font-medium" style={{ color: "var(--text)" }}>
            nexTalk
          </span>
        </div>
        <button
          onClick={() => {
            setMainTab("chats");
            searchRef.current?.focus();
          }}
          aria-label="New chat"
          title="New chat"
          className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--card)]"
        >
          <SquarePen size={18} strokeWidth={1.5} />
        </button>
      </div>

      {/* ── Search ── */}
      <div className="px-4 pb-3 shrink-0">
        <div
          className="flex items-center gap-2 rounded-lg px-3 h-9 border border-[var(--line)] transition-colors focus-within:border-[var(--line-strong)]"
          style={{ background: "var(--card)" }}
        >
          <Search size={16} strokeWidth={1.5} className="shrink-0" style={{ color: "var(--muted)" }} />
          <input
            ref={searchRef}
            value={mainTab === "chats" ? search : friendSearch}
            onChange={(e) => {
              const val = e.target.value;
              if (mainTab === "chats") {
                setSearch(val);
                if (!val.trim()) dispatch(setSearchData([]));
              } else setFriendSearch(val);
            }}
            placeholder={mainTab === "chats" ? "Search chats" : "Find people by name"}
            className="flex-1 bg-transparent text-sm outline-none border-none min-w-0 placeholder:text-[var(--muted)]"
            style={{ color: "var(--text)" }}
          />
          {(mainTab === "chats" ? search : friendSearch) && (
            <button
              onClick={() => {
                if (mainTab === "chats") {
                  setSearch("");
                  dispatch(setSearchData([]));
                } else {
                  setFriendSearch("");
                  setSearchResults([]);
                }
              }}
              aria-label="Clear search"
              className="shrink-0 w-5 h-5 rounded flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)]"
            >
              <X size={14} strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>

      {/* ── Main Tabs: segmented ── */}
      <div className="px-4 pb-2 shrink-0">
        <div className="flex p-1 rounded-lg gap-1" style={{ background: "var(--raised)" }}>
          {[
            { key: "chats", label: "Chats" },
            { key: "friends", label: "Friends" },
          ].map(({ key, label }) => {
            const active = mainTab === key;
            return (
              <button
                key={key}
                onClick={() => {
                  setMainTab(key);
                  if (key === "friends") dispatch(setSelectedUser(null));
                }}
                className="flex-1 h-8 rounded-md text-sm transition-colors flex items-center justify-center gap-2"
                style={{
                  background: active ? "var(--card)" : "transparent",
                  color: active ? "var(--text)" : "var(--muted)",
                  boxShadow: active ? "0 1px 2px rgba(0,0,0,0.08)" : "none",
                }}
              >
                {label}
                {key === "friends" && pendingRequests.length > 0 && (
                  <span
                    className="text-xs font-medium tabular-nums rounded-full min-w-5 h-5 px-1.5 flex items-center justify-center leading-none"
                    style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
                  >
                    {pendingRequests.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ════════ CHATS PANEL ════════ */}
      {mainTab === "chats" && (
        <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
          {filteredChats.length > 0 && (
            <p
              className="px-4 pt-4 pb-2 text-xs font-medium shrink-0"
              style={{ color: "var(--muted)" }}
            >
              {search.trim() ? "Search results" : "Recent"}
            </p>
          )}
          <div
            className="flex-1 overflow-y-auto px-2 pb-32 min-h-0 scrollbar-thin"
            style={{ scrollbarColor: "var(--line-strong) transparent" }}
          >
            {filteredChats.length === 0 && (
              <div className="flex flex-col items-center justify-center mt-16 gap-3">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ background: "var(--raised)" }}
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    style={{ color: "var(--muted)" }}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
                    />
                  </svg>
                </div>
                <div className="text-center">
                  <p
                    className="text-sm"
                    style={{ color: "var(--text-2)" }}
                  >
                    {search.trim()
                      ? `No results for "${search}"`
                      : "No conversations yet"}
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: "var(--muted)" }}
                  >
                    {search.trim()
                      ? "Try a different name"
                      : "Add friends to start chatting"}
                  </p>
                </div>
              </div>
            )}

            {filteredChats.map((chat) => {
              const isOnline = onlineUser?.includes(chat._id);
              const isActive = chat._id === selectedUser?._id;
              return (
                <button
                  key={chat._id}
                  onClick={() => {
                    dispatch(setSelectedUser(chat));
                    dispatch(resetUnread({ userId: chat._id }));
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors duration-150 mb-0.5 hover:bg-[var(--card)]"
                  style={{
                    background: isActive ? "var(--raised)" : undefined,
                    border: isActive
                      ? "1px solid var(--line-strong)"
                      : "1px solid transparent",
                  }}
                >
                  <Avatar
                    id={chat._id}
                    image={chat.image}
                    name={chat.name || chat.userName}
                    online={isOnline}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span
                        className="text-sm font-medium truncate"
                        style={{ color: "var(--text)" }}
                      >
                        {chat.name || chat.userName}
                      </span>
                      <span
                        className="text-xs tabular-nums shrink-0 ml-2"
                        style={{ color: "var(--muted)" }}
                      >
                        {formatTime(chat.lastMessageTime)}
                      </span>
                    </div>
                    <p
                      className="text-xs truncate"
                      style={{ color: "var(--muted)" }}
                    >
                      {chat.lastMessage || "No messages yet"}
                    </p>
                  </div>
                  {chat.unread > 0 && (
                    <span
                      className="shrink-0 text-xs font-medium tabular-nums rounded-full min-w-5 h-5 px-1.5 flex items-center justify-center"
                      style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
                    >
                      {chat.unread > 9 ? "9+" : chat.unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ════════ FRIENDS PANEL ════════ */}
      {mainTab === "friends" && (
        <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div
            className="flex gap-2 px-4 py-3 shrink-0 border-b"
            style={{ borderColor: "var(--line)" }}
          >
            {[
              { key: "add", label: "Add people" },
              { key: "pending", label: "Pending" },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFriendTab(key)}
                className="flex-1 h-8 text-xs font-medium rounded-lg border transition-colors flex items-center justify-center gap-1.5"
                style={{
                  background:
                    friendTab === key
                      ? "var(--raised)"
                      : "transparent",
                  borderColor:
                    friendTab === key
                      ? "var(--line-strong)"
                      : "var(--line)",
                  color:
                    friendTab === key ? "var(--text)" : "var(--muted)",
                }}
              >
                {label}
                {key === "pending" && pendingRequests.length > 0 && (
                  <span
                    className="text-xs font-medium tabular-nums rounded-full min-w-5 h-5 px-1.5 flex items-center justify-center leading-none"
                    style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
                  >
                    {pendingRequests.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Add tab */}
          {friendTab === "add" && (
            <div className="flex-1 overflow-y-auto min-h-0 px-2 py-2 pb-32">
              {!friendSearch.trim() && (
                <div className="flex flex-col items-center justify-center mt-12 gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ background: "var(--raised)" }}
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      style={{ color: "var(--muted)" }}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z"
                      />
                    </svg>
                  </div>
                  <div className="text-center">
                    <p
                      className="text-sm"
                      style={{ color: "var(--text-2)" }}
                    >
                      Find people
                    </p>
                    <p
                      className="text-xs mt-1"
                      style={{ color: "var(--muted)" }}
                    >
                      Search by name or username
                    </p>
                  </div>
                </div>
              )}
              {friendSearch.trim() && searchResults.length === 0 && (
                <div className="flex flex-col items-center justify-center mt-12 gap-2">
                  <p
                    className="text-sm"
                    style={{ color: "var(--text-2)" }}
                  >
                    No users found
                  </p>
                  <p
                    className="text-xs"
                    style={{ color: "var(--muted)" }}
                  >
                    Try a different search
                  </p>
                </div>
              )}
              {searchResults.map((user) => {
                if (user._id === userData?._id) return null;
                const sent = sentRequests.includes(user._id);
                return (
                  <div
                    key={user._id}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl mb-2 transition-colors"
                    style={{
                      background: "var(--card)",
                      border: "1px solid var(--line)",
                    }}
                  >
                    <Avatar
                      id={user._id}
                      image={user.image}
                      name={user.userName || user.name}
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-sm font-medium truncate"
                        style={{ color: "var(--text)" }}
                      >
                        {user.userName || user.name}
                      </p>
                      <p
                        className="text-xs"
                        style={{ color: "var(--muted)" }}
                      >
                        @{(user.userName || user.name)?.toLowerCase()}
                      </p>
                    </div>
                    <button
                      disabled={sent}
                      onClick={() => sendFriendRequest(user._id)}
                      className="text-xs h-8 px-3 rounded-lg border font-medium transition-colors shrink-0"
                      style={{
                        borderColor: sent
                          ? "var(--line)"
                          : "var(--line-strong)",
                        color: sent ? "var(--muted)" : "var(--text)",
                        background: sent
                          ? "transparent"
                          : "var(--raised)",
                        cursor: sent ? "not-allowed" : "pointer",
                      }}
                    >
                      {sent ? "Sent" : "Add"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pending tab */}
          {friendTab === "pending" && (
            <div className="flex-1 overflow-y-auto min-h-0 px-2 py-2 pb-32">
              {pendingRequests.length === 0 && (
                <div className="flex flex-col items-center justify-center mt-12 gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ background: "var(--raised)" }}
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      style={{ color: "var(--muted)" }}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
                      />
                    </svg>
                  </div>
                  <div className="text-center">
                    <p
                      className="text-sm"
                      style={{ color: "var(--text-2)" }}
                    >
                      No pending requests
                    </p>
                    <p
                      className="text-xs mt-1"
                      style={{ color: "var(--muted)" }}
                    >
                      You're all caught up
                    </p>
                  </div>
                </div>
              )}
              {pendingRequests.map((req) => {
                const sender = req.sender ?? req;
                const busy = loadingReq === req._id;
                return (
                  <div
                    key={req._id}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl mb-2"
                    style={{
                      background: "var(--card)",
                      border: "1px solid var(--line)",
                    }}
                  >
                    <Avatar
                      id={sender._id}
                      image={sender.image}
                      name={sender.userName || sender.name}
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-sm font-medium truncate"
                        style={{ color: "var(--text)" }}
                      >
                        {sender.userName || sender.name}
                      </p>
                      <p
                        className="text-xs"
                        style={{ color: "var(--muted)" }}
                      >
                        wants to connect
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        disabled={busy}
                        onClick={() => acceptRequest(req._id)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform active:scale-95 disabled:opacity-40"
                        style={{ background: "var(--online)", color: "#ffffff" }}
                        title="Accept"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2.5}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4.5 12.75l6 6 9-13.5"
                          />
                        </svg>
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => declineRequest(req._id)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors active:scale-95 disabled:opacity-40"
                        style={{
                          background: "var(--raised)",
                          color: "var(--text-2)",
                        }}
                        title="Decline"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2.5}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Footer: you ── */}
      <div
        className="absolute bottom-0 left-0 w-full px-3 pt-3 pb-2 border-t"
        style={{ background: "var(--bg-deep)", borderColor: "var(--line)" }}
      >
        <div className="flex items-center gap-1">
          <button
            onClick={() => navigate("/profile")}
            className="flex-1 min-w-0 flex items-center gap-3 px-2 h-12 rounded-lg text-left transition-colors hover:bg-[var(--card)]"
          >
            <div className="relative shrink-0">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium overflow-hidden"
                style={{ background: myPalette.bg, color: myPalette.text }}
              >
                {userData?.image ? (
                  <img src={userData.image} alt="" className="w-full h-full object-cover rounded-full" />
                ) : (
                  initials(userData?.name || userData?.userName)
                )}
              </div>
              <span
                className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2"
                style={{ background: "var(--online)", borderColor: "var(--bg-deep)" }}
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>
                {userData?.name || userData?.userName}
              </p>
              <p className="text-xs truncate" style={{ color: "var(--muted)" }}>
                @{userData?.userName}
              </p>
            </div>
          </button>
          <button
            onClick={() => navigate("/profile")}
            aria-label="Edit profile"
            title="Edit profile"
            className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center transition-colors text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--card)]"
          >
            <Settings size={18} strokeWidth={1.5} />
          </button>
          <button
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
            className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center transition-colors text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[rgba(229,72,77,0.08)]"
          >
            <LogOut size={18} strokeWidth={1.5} />
          </button>
        </div>
        <p className="text-xs text-center mt-2" style={{ color: "var(--muted)" }}>
          © {new Date().getFullYear()} Vijay Rana
        </p>
      </div>
    </div>
  );
}
