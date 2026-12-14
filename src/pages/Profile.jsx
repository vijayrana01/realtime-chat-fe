import { useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { setUserData } from "../Redux/userSlice";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

export default function Profile() {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const [name, setName]                   = useState(userData?.name  || "");
  const [avatarPreview, setAvatarPreview] = useState(userData?.image || null);
  const [backEndImage, setBackEndImage]   = useState(null);
  const [editing, setEditing]             = useState(false);
  const [original, setOriginal]           = useState("");
  const [saving, setSaving]               = useState(false);
  const [error, setError]                 = useState("");

  const fileRef = useRef();
  const nameRef = useRef();
  const navigate = useNavigate();

  const initials = (name?.[0] || userData?.userName?.[0] || "U").toUpperCase();

  const startEdit = () => {
    setOriginal(name);
    setEditing(true);
    setTimeout(() => nameRef.current?.focus(), 0);
  };

  const cancelEdit = () => {
    setError("");
    setName(original);
    setEditing(false);
  };

  const handleAvatarChange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  setBackEndImage(file);
  setAvatarPreview(URL.createObjectURL(file));
  setEditing(true); // ✅ show Save button when avatar changes
  setOriginal(name); // ✅ preserve cancel-restore point
};

  const handleProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("name", name);
      if (backEndImage) {
        formData.append("image", backEndImage);
      }
      const result = await axios.put(
        `${API_URL}/api/user/profile`,
        formData,
        { withCredentials: true }
      );
      dispatch(setUserData(result.data.user));
      navigate("/"); // ✅ redirect to home after update
      setEditing(false);
    } catch (err) {
      console.error("Update failed:", err);
      setError(err.response?.data?.message || "Couldn't save your profile. Try again");
    } finally {
      setSaving(false);
    }
  };

  const readOnlyFields = [
    {
      key: "userName",
      label: "Username",
      value: userData?.userName || "",
      icon: (
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      ),
    },
    {
      key: "email",
      label: "Email",
      value: userData?.email || "",
      icon: (
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center relative p-6">
      <button
        type="button"
        className="absolute top-6 left-6 h-8 px-2 -ml-2 rounded-lg flex items-center gap-2 text-sm text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--raised)] transition-colors"
        onClick={() => navigate("/")}
      >
        <ArrowLeft size={16} strokeWidth={1.5} />
        Chats
      </button>

      <form onSubmit={handleProfile} className="w-full max-w-sm">

        {/* Avatar */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative w-24 h-24 mb-3">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Avatar"
                className="w-24 h-24 rounded-full object-cover border border-[var(--line-strong)]"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-[var(--raised)] border border-[var(--line-strong)] flex items-center justify-center text-[var(--text-2)] text-2xl font-medium">
                {initials}
              </div>
            )}
            <button
              type="button"
              onClick={() => fileRef.current.click()}
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[var(--raised)] border border-[var(--bg)] flex items-center justify-center text-[var(--text-2)] hover:text-[var(--text)] transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <p className="text-[var(--text)] font-medium text-lg">
            {name || `@${userData?.userName}`}
          </p>
          <span className="text-sm text-[var(--text-2)] mt-1">{userData?.email}</span>
          <span className="text-xs text-[var(--text-2)] mt-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--online)] inline-block" />
            Online
          </span>
        </div>

        {/* Fields */}
        <div className="bg-[var(--card)] rounded-2xl border border-[var(--line)] p-4">
          <p className="text-xs text-[var(--muted)] mb-2">
            Account details
          </p>

          {/* Name — editable */}
          <div className="flex items-center gap-3 py-3 border-b border-[var(--line)]">
            <div className="w-8 h-8 rounded-lg bg-[var(--raised)] flex items-center justify-center shrink-0">
              <svg className="w-4 h-4 text-[var(--muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A8.966 8.966 0 0112 15a8.966 8.966 0 016.879 2.804M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-[var(--muted)] mb-0.5">Full name</p>
              <input
                ref={nameRef}
                value={name}
                readOnly={!editing}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full bg-transparent text-sm font-medium text-[var(--text)] placeholder:text-[var(--muted)] outline-none border-none read-only:cursor-default"
              />
            </div>
            {!editing && (
              <button
                type="button"
                onClick={startEdit}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] transition-colors shrink-0"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
            )}
          </div>

          {/* Username & Email — read-only */}
          {readOnlyFields.map(({ key, label, value, icon }) => (
            <div key={key} className="flex items-center gap-3 py-3 border-b border-[var(--line)] last:border-none">
              <div className="w-8 h-8 rounded-lg bg-[var(--raised)] flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-[var(--muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  {icon}
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-[var(--muted)] mb-0.5">{label}</p>
                <input
                  value={value}
                  readOnly
                  className="w-full bg-transparent text-sm font-medium text-[var(--text)] outline-none border-none cursor-default select-text"
                />
              </div>
            </div>
          ))}

          {error && (
            <p className="text-sm mt-4 px-1" role="alert" style={{ color: "var(--danger)" }}>
              {error}
            </p>
          )}

          {/* Save / Cancel */}
          {editing && (
            <div className="flex gap-2 mt-4">
              <button
                type="button"
                onClick={cancelEdit}
                className="flex-1 h-9 rounded-lg border border-[var(--line)] bg-[var(--raised)] text-[var(--text)] text-sm hover:border-[var(--line-strong)] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 h-9 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] font-medium text-sm hover:brightness-105 transition-[filter] disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          )}
        </div>

        {/* Member since */}
        {userData?.createdAt && (
          <p className="text-center text-xs text-[var(--muted)] mt-6 tabular-nums">
            Member since{" "}
            {new Date(userData.createdAt).toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </p>
        )}
      </form>
    </div>
  );
}