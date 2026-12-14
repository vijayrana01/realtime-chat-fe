import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import getCurrentUser from "./customHooks/getCurrentUser";
import { useDispatch, useSelector } from "react-redux";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import GetOtherUsers from "./customHooks/getOtherUsers";
import { io } from "socket.io-client";
import { useEffect } from "react";
import { setOnlieUser, setSocket } from "./Redux/userSlice";

const App = () => {
  const API_URL = import.meta.env.VITE_API_URL;
  getCurrentUser();
  GetOtherUsers();
  const { userData, socket, authChecked } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  useEffect(() => {
    if (userData) {
      const socketio = io(`${API_URL}`, {
        withCredentials: true,
        query: {
          userId: userData?._id,
        },
      });
      dispatch(setSocket(socketio));
      socketio.on("getOnlineUser", (users) => {
        dispatch(setOnlieUser(users));
      });
      return () => socketio.close();
    } else {
      if (socket) {
        socket.close();
        dispatch(setSocket(null));
      }
    }
  }, [userData]);

  // Until the session check answers we don't know which page is right,
  // so show a quiet splash instead of flashing /login for logged-in users.
  if (!authChecked) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--bg)" }}
        aria-busy="true"
        aria-label="Loading nexTalk"
      >
        <svg width="28" height="28" viewBox="0 0 16 16" fill="var(--accent)" aria-hidden="true">
          <circle cx="8" cy="3.5" r="1.5" />
          <circle cx="3" cy="8" r="1.5" />
          <circle cx="13" cy="8" r="1.5" />
          <circle cx="5.5" cy="12.5" r="1.5" />
          <circle cx="10.5" cy="12.5" r="1.5" />
        </svg>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={!userData ? <Login /> : <Navigate to="/" />}
      />
      <Route
        path="/signup"
        element={!userData ? <Signup /> : <Navigate to="/profile" />}
      />
      <Route
        path="/profile"
        element={userData ? <Profile /> : <Navigate to="/signup" />}
      />
      <Route
        path="/"
        element={userData ? <Home /> : <Navigate to="/login" />}
      />
    </Routes>
  );
};

export default App;
