import React, { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import api from "../utils/axios";

const FailurePage = () => {
  const [error, setError] = useState("Verifying payment failure...");
  const location = useLocation();

  useEffect(() => {
    const handlePaymentFailure = async () => {
      try {
        const params = new URLSearchParams(location.search);
        const method = params.get("method");
        let transaction_uuid = params.get("transaction_uuid");

        console.log("Raw Failure page query params:", {
          method,
          transaction_uuid,
        });

        if (method !== "esewa" || !transaction_uuid) {
          console.error("Invalid or missing payment data:", {
            method,
            transaction_uuid,
          });
          setError("Invalid payment data. Please try again.");
          return;
        }

        // Clean transaction_uuid (remove ?data=... suffix)
        const cleanUuidMatch = transaction_uuid.match(/^txn_\d+_[a-f0-9-]+/);
        transaction_uuid = cleanUuidMatch
          ? cleanUuidMatch[0]
          : transaction_uuid;
        console.log("Cleaned transaction_uuid:", transaction_uuid);

        if (
          !transaction_uuid.startsWith("txn_") ||
          transaction_uuid.includes("?")
        ) {
          console.error(
            "Invalid transaction_uuid format after cleaning:",
            transaction_uuid
          );
          setError("Invalid transaction UUID format. Please try again.");
          return;
        }

        // Notify backend of payment failure
        const response = await api.post("/api/payment/fail-esewa", {
          transaction_uuid,
        });

        console.log("Failure response:", response.data);
        setError(
          `Payment failed: ${response.data.message || "Please try again."}`
        );
      } catch (err) {
        console.error("Failure error:", err.response?.data || err.message);
        setError(
          err.response?.data?.error
            ? `${err.response.data.error}${
                err.response.data.details
                  ? `: ${err.response.data.details}`
                  : ""
              }`
            : "Payment failure verification failed. Please try again."
        );
      }
    };

    handlePaymentFailure();
  }, [location]);

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-md shadow-md max-w-md w-full">
        <h2 className="text-2xl font-bold text-center text-gray-900">
          Payment Failed or Cancled
        </h2>
        {/* <p className="text-center text-red-600 mt-4">{error}</p> */}
        <Link
          to="/"
          className="block w-full text-center bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 mt-4"
        >
          Back to Dahboard
        </Link>
      </div>
    </div>
  );
};

export default FailurePage;
