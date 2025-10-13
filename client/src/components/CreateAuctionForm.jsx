import React, { useState } from "react";

const CreateAuctionForm = ({ onSubmit }) => {
  const [itemName, setItemName] = useState("");
  const [startingPrice, setStartingPrice] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [itemCategory, setItemCategory] = useState("");
  const [itemStartDate, setItemStartDate] = useState("");
  const [itemEndDate, setItemEndDate] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const start = new Date(itemStartDate);
    const end = new Date(itemEndDate);
    const minDurationMs = 60 * 60 * 1000; // 1 hour

    if (end <= start) {
      setError("End date must be after start date.");
      return;
    }
    if (end - start < minDurationMs) {
      setError("Auction duration must be at least 1 hour.");
      return;
    }

    setError("");
    // Submit to backend
    const auctionData = {
      itemName,
      startingPrice,
      itemDescription,
      itemCategory,
      itemStartDate,
      itemEndDate,
    };
    if (onSubmit) {
      onSubmit(auctionData);
    }
    // Or use fetch/axios to POST to your backend
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Create Auction</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <input
        type="text"
        placeholder="Item Name"
        value={itemName}
        onChange={e => setItemName(e.target.value)}
        required
      />
      <input
        type="number"
        placeholder="Starting Price"
        value={startingPrice}
        onChange={e => setStartingPrice(e.target.value)}
        required
      />
      <input
        type="text"
        placeholder="Description"
        value={itemDescription}
        onChange={e => setItemDescription(e.target.value)}
        required
      />
      <input
        type="text"
        placeholder="Category"
        value={itemCategory}
        onChange={e => setItemCategory(e.target.value)}
        required
      />
      <label>Start Date & Time:</label>
      <input
        type="datetime-local"
        value={itemStartDate}
        onChange={e => setItemStartDate(e.target.value)}
        required
      />
      <label>End Date & Time:</label>
      <input
        type="datetime-local"
        value={itemEndDate}
        onChange={e => setItemEndDate(e.target.value)}
        required
      />
      <button type="submit">Create Auction</button>
    </form>
  );
};

export default CreateAuctionForm;