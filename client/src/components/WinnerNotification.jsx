import React, { useEffect } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:3000"); // Update if your backend runs elsewhere

const WinnerNotification = () => {
  useEffect(() => {
    socket.on("winner-announced", (data) => {
      alert(`Winner announced for ${data.itemName}!\nWinner: ${data.winner}\nAmount: Rs ${data.amount}`);
    });

    return () => {
      socket.off("winner-announced");
    };
  }, []);

  return null; // No UI needed, just notifications
};

export default WinnerNotification;