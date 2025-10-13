import React, { useEffect, useState } from "react";
import Payment from "./Payment";

const Winner = ({ auctionId, currentUserId }) => {
  const [winner, setWinner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);

  useEffect(() => {
    fetch(`/auction/winner/${auctionId}`)
      .then((res) => res.json())
      .then((data) => {
        setWinner(data);
        setLoading(false);
      });
  }, [auctionId]);

  // Callback for payment completion (implement in Payment component)
  const handlePaymentSuccess = () => {
    setPaymentDone(true);
  };

  if (loading) return <p>Loading winner...</p>;
  if (winner.message) return <p>{winner.message}</p>;

  // Only show to winner
  if (winner.bidderId !== currentUserId) {
    return <p>Only the winner can view and pay for this auction.</p>;
  }

  return (
    <div>
      <h2>Auction Winner</h2>
      <p>Name: {winner.winner}</p>
      <p>Bid Amount: Rs {winner.amount}</p>
      <div style={{ color: "green", fontWeight: "bold" }}>
        🎉 Congratulations! You are the winner of this auction!
        <br />
        {!paymentDone ? (
          <>
            <p style={{ color: "red" }}>
              You must complete payment to proceed.
            </p>
            <Payment onSuccess={handlePaymentSuccess} />
          </>
        ) : (
          <p style={{ color: "blue" }}>✅ Payment completed. Thank you!</p>
        )}
      </div>
    </div>
  );
};

export default Winner;