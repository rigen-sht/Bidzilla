import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; // assume you store logged-in user here

const socket = io("http://localhost:4000", { withCredentials: true });

export default function AuctionRoom() {
  const [winner, setWinner] = useState(null);
  const [bids, setBids] = useState([]);
  const navigate = useNavigate();
  const { user } = useAuth(); // 👈 logged-in user info (user._id)

  useEffect(() => {
    socket.on("winner-announced", (data) => {
      setWinner(data);

      // announce to everyone
      alert(`🏆 Winner for ${data.itemName}: ${data.winner} with Rs.${data.amount}`);

      // ✅ redirect winner only
      if (data.winnerId === user._id) {
        navigate(`/payment/${data.auctionId}`);
      }
    });

    socket.on("bid-update", (data) => {
      setBids((prev) => [...prev, data]);
    });

    return () => {
      socket.off("winner-announced");
      socket.off("bid-update");
    };
  }, [user, navigate]);

  return (
    <div>
      <h2>Live Auction</h2>

      {winner && (
        <p>
          🏆 Winner: {winner.winner} - Rs.{winner.amount}
        </p>
      )}

      <ul>
        {bids.map((b, i) => (
          <li key={i}>{b.user}: Rs.{b.amount}</li>
        ))}
      </ul>
    </div>
  );
}
