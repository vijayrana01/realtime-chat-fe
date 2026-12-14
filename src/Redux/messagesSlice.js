import { createSlice } from "@reduxjs/toolkit";

const RANK = { sent: 0, delivered: 1, seen: 2 };
const idOf = (v) => String(v?._id ?? v);

export const messagesSlice = createSlice({
  name: "message",
  initialState: {
    messages: null,
  },
  reducers: {
    setMessages: (state, action) => {
      state.messages = action.payload;
    },
    // Append once: the same message arrives from the HTTP response and the socket
    addMessage: (state, action) => {
      const msg = action.payload;
      const list = Array.isArray(state.messages) ? state.messages : [];
      const existing = list.find((m) => m._id === msg._id);
      if (existing) {
        if ((RANK[msg.status] ?? 0) > (RANK[existing.status] ?? 0)) existing.status = msg.status;
        return;
      }
      state.messages = [...list, msg];
    },
    // Raise the status of my messages to `receiverId`; never lowers it
    updateStatus: (state, action) => {
      const { receiverId, status } = action.payload;
      (state.messages || []).forEach((m) => {
        if (idOf(m.receiver) === String(receiverId) && (RANK[m.status] ?? 0) < RANK[status]) {
          m.status = status;
        }
      });
    },
  },
});
export const { setMessages, addMessage, updateStatus } = messagesSlice.actions;
export default messagesSlice.reducer;
