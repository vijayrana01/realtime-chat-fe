import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setSelectedUser, setUserData } from "../Redux/userSlice";
import AuthPreview from "../component/AuthPreview";

const inputStyle = { color: "var(--text)" };

export default function NexTalkLogin() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, form, {
        withCredentials: true,
      });
      dispatch(setUserData(response.data.user));
      dispatch(setSelectedUser(null));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const fieldBase =
    "flex items-center gap-3 px-4 h-11 rounded-lg border transition-colors duration-150";
  const fieldStyle = (name) =>
    focused === name
      ? `${fieldBase} border-[var(--accent-text)] bg-[var(--card)]`
      : `${fieldBase} border-[var(--line-strong)] bg-[var(--card)] hover:border-[rgba(23,23,23,0.28)]`;

  return (
    <div
      className="min-h-screen grid lg:grid-cols-[minmax(440px,5fr)_7fr] font-sans"
      style={{ background: "var(--bg)" }}
    >
      <div className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="var(--accent)">
              <circle cx="8" cy="3.5" r="1.5" />
              <circle cx="3" cy="8" r="1.5" />
              <circle cx="13" cy="8" r="1.5" />
              <circle cx="5.5" cy="12.5" r="1.5" />
              <circle cx="10.5" cy="12.5" r="1.5" />
            </svg>
          </div>
          <span
            className="text-lg font-medium"
            style={{ color: "var(--text)" }}
          >
            nexTalk
          </span>
        </div>

        <div className="flex-1 flex flex-col justify-center w-full max-w-sm mx-auto py-12">
        {/* Heading */}
        <div className="mb-8">
          <h1
            className="text-2xl font-medium"
            style={{ color: "var(--text)" }}
          >
            Sign in
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "var(--text-2)" }}
          >
            Pick up your chats where you left off
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {/* Error */}
          {error && (
            <div
              className="text-sm rounded-lg px-3 py-2"
              style={{
                background: "rgba(220,38,38,0.06)",
                border: "1px solid rgba(220,38,38,0.2)",
                color: "var(--danger)",
              }}
            >
              {error}
            </div>
          )}

          {/* Email */}
          <div className={fieldStyle("email")}>
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
              style={{ color: "var(--muted)" }}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
              />
            </svg>
            <input
              name="email"
              type="email"
              placeholder="Email address"
              value={form.email}
              onChange={handleChange}
              onFocus={() => setFocused("email")}
              onBlur={() => setFocused("")}
              style={inputStyle}
              className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-[var(--muted)]"
              required
            />
          </div>

          {/* Password */}
          <div className={fieldStyle("password")}>
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
              style={{ color: "var(--muted)" }}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
              />
            </svg>
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              onFocus={() => setFocused("password")}
              onBlur={() => setFocused("")}
              style={inputStyle}
              className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-[var(--muted)]"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="shrink-0 transition-colors"
              style={{
                color: "var(--muted)",
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
              aria-label="Toggle password"
            >
              {showPassword ? (
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                  />
                </svg>
              ) : (
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              )}
            </button>
          </div>

          {/* Remember + Forgot */}
          <div className="flex items-center justify-between mt-0.5">
            <label
              className="flex items-center gap-2 cursor-pointer select-none"
              onClick={() => setRememberMe(!rememberMe)}
            >
              <div
                className="w-4 h-4 rounded border flex items-center justify-center transition-colors duration-150"
                style={{
                  border: `1px solid ${rememberMe ? "var(--accent)" : "var(--line-strong)"}`,
                  background: rememberMe ? "var(--accent)" : "transparent",
                }}
              >
                {rememberMe && (
                  <svg
                    className="w-2.5 h-2.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="var(--accent-ink)"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
              <span
                className="text-xs"
                style={{ color: "var(--text-2)" }}
              >
                Remember me
              </span>
            </label>
            <span
              className="text-xs cursor-pointer"
              style={{ color: "var(--text-2)" }}
            >
              Forgot password
            </span>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full h-11 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-[transform,filter] duration-100 hover:brightness-105 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
            style={{
              background: "var(--accent)",
              color: "var(--accent-ink)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.24)",
              border: "none",
            }}
          >
            {loading ? (
              <>
                <svg
                  className="w-4 h-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Signing in…
              </>
            ) : (
              "Sign in"
            )}
          </button>
        </form>

        {/* Footer */}
        <p
          className="text-sm mt-8"
          style={{ color: "var(--text-2)" }}
        >
          New to nexTalk?{" "}
          <button
            type="button"
            className="font-medium hover:underline underline-offset-4"
            style={{ color: "var(--accent-text)" }}
            onClick={() => navigate("/signup")}
          >
            Create an account
          </button>
        </p>
        </div>
      </div>

      <AuthPreview />
    </div>
  );
}