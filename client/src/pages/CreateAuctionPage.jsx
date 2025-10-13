// Example: d:\csit\backup with winner in backend\bidzilla\online-auction-system\client\src\pages\CreateAuctionPage.jsx
import React from "react";
import CreateAuctionForm from "../components/CreateAuctionForm";

const CreateAuctionPage = () => {
  const handleAuctionSubmit = async (auctionData) => {
    // Send auctionData to your backend API
    await fetch("/auction/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(auctionData),
    });
    // Add redirect or success message here
  };

  return (
    <div>
      <CreateAuctionForm onSubmit={handleAuctionSubmit} />
    </div>
  );
};

export default CreateAuctionPage;