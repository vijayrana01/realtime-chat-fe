// The right half of the auth screens: a quiet look at a real nexTalk conversation.
const thread = [
  { from: "them", text: "Are we still on for tonight?", time: "19:42" },
  { from: "me", text: "Yes, 8 at the usual place", time: "19:43" },
  { from: "them", text: "Perfect. I'll bring the photos from the trip", time: "19:43" },
  { from: "me", text: "Can't wait to see them", time: "19:44" },
];

const AuthPreview = () => (
  <div
    className="hidden lg:flex flex-col justify-center gap-8 px-16 py-12 border-l"
    style={{ background: "var(--bg-deep)", borderColor: "var(--line)" }}
  >
    <div className="max-w-md">
      <p className="text-3xl font-medium leading-tight" style={{ color: "var(--text)" }}>
        Talk to your friends the moment they're online
      </p>
      <p className="text-sm mt-3" style={{ color: "var(--text-2)" }}>
        Add people, see who's around and chat in real time
      </p>
    </div>

    {/* Conversation window */}
    <div
      className="w-full max-w-md rounded-2xl overflow-hidden"
      style={{
        background: "var(--card)",
        border: "1px solid var(--line)",
        boxShadow: "0 1px 2px rgba(0,0,0,0.04), 0 16px 40px rgba(0,0,0,0.08)",
      }}
    >
      <div
        className="flex items-center gap-3 px-4 h-16 border-b"
        style={{ borderColor: "var(--line)" }}
      >
        <div className="relative shrink-0">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium"
            style={{ background: "rgba(214,128,110,0.16)", color: "#a4513f" }}
          >
            MC
          </div>
          <span
            className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2"
            style={{ background: "var(--online)", borderColor: "var(--bg)" }}
          />
        </div>
        <div>
          <p className="text-sm font-medium" style={{ color: "var(--text)" }}>
            Maya Chen
          </p>
          <p className="text-xs flex items-center gap-1.5 mt-0.5" style={{ color: "var(--text-2)" }}>
            <span className="w-2 h-2 rounded-full" style={{ background: "var(--online)" }} />
            Online
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 px-4 py-6">
        {thread.map((m, i) => {
          const mine = m.from === "me";
          return (
            <div key={i} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
              <div
                className={`px-4 py-2 text-sm leading-relaxed rounded-2xl max-w-[80%] ${mine ? "rounded-br-md" : "rounded-bl-md"}`}
                style={
                  mine
                    ? { background: "var(--accent)", color: "var(--accent-ink)" }
                    : { background: "var(--raised)", color: "var(--text)", border: "1px solid var(--line)" }
                }
              >
                {m.text}
              </div>
              <span className="text-xs tabular-nums mt-1 px-1" style={{ color: "var(--muted)" }}>
                {m.time}
              </span>
            </div>
          );
        })}
      </div>

      <div className="px-4 pb-4">
        <div
          className="flex items-center rounded-full px-4 h-10 text-sm"
          style={{ background: "var(--raised)", border: "1px solid var(--line)", color: "var(--muted)" }}
        >
          Type a message…
        </div>
      </div>
    </div>
  </div>
);

export default AuthPreview;
