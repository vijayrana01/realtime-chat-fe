import React from "react";
import Sidebar from "../component/Sidebar";
import MessageArea from "../component/MessageArea";
import { useSelector } from "react-redux";
import GetMessages from "../customHooks/getMessages";
import MessageNotifier from "../component/MessageNotifier";

const Home = () => {
  const { selectedUser } = useSelector((state) => state.user);
  GetMessages();
  return (
    <div className="flex w-full h-screen overflow-hidden">
      <Sidebar />
      <MessageArea />
      <MessageNotifier />
    </div>
  );
};

export default Home;
