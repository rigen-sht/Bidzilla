import React, { useState, useEffect } from "react";
import api from "../utils/axios"; // Custom axios
import { useParams } from "react-router-dom";

const EsewaPayment = () => {
  const { itemId } = useParams();
  const [amount, setAmount] = useState("");
  const [productName, setProductName] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const storedAmount = localStorage.getItem("amount");
    const storedProductName = localStorage.getItem("itemName");
    const storedTransactionId = localStorage.getItem("transactionId");

    if (storedAmount && storedProductName && storedTransactionId && itemId) {
      setAmount(storedAmount);
      setProductName(storedProductName);
      setTransactionId(storedTransactionId);
    } else {
      setError("Missing auction data. Please try again.");
    }
  }, [itemId]);

  const handlePayment = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.post("/api/payment/initiate-esewa", {
        method: "esewa",
        amount,
        productName,
        transactionId,
      });

      const paymentData = response.data;

      const form = document.createElement("form");
      form.method = "POST";
      form.action = "https://rc-epay.esewa.com.np/api/epay/main/v2/form";

      const esewaPayload = {
        amount: paymentData.amount,
        tax_amount: paymentData.esewaConfig.tax_amount,
        total_amount: paymentData.esewaConfig.total_amount,
        transaction_uuid: paymentData.esewaConfig.transaction_uuid,
        product_code: paymentData.esewaConfig.product_code,
        product_service_charge: paymentData.esewaConfig.product_service_charge,
        product_delivery_charge:
          paymentData.esewaConfig.product_delivery_charge,
        success_url: paymentData.esewaConfig.success_url,
        failure_url: paymentData.esewaConfig.failure_url,
        signed_field_names: paymentData.esewaConfig.signed_field_names,
        signature: paymentData.esewaConfig.signature,
      };

      Object.entries(esewaPayload).forEach(([key, value]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = String(value);
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();
      document.body.removeChild(form);

      // Clean up localStorage
      localStorage.removeItem("amount");
      localStorage.removeItem("itemName");
      localStorage.removeItem("transactionId");
    } catch (error) {
      console.error("Payment error:", error);
      setError(
        error.response?.data?.error ||
          "Payment initiation failed. Please try again."
      );
      alert(error.response?.data?.error || "Payment failed. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-md shadow-md max-w-md w-full">
        <h2 className="text-2xl font-bold text-center text-gray-900">
          eSewa Payment
        </h2>
        <p className="text-center text-gray-600 mb-4">Pay for auction item</p>
        <form onSubmit={handlePayment}>
          {error && (
            <div className="text-red-500 bg-red-50 p-2 rounded mb-4">
              {error}
            </div>
          )}
          <div className="mb-4">
            <label
              htmlFor="amount"
              className="block text-sm font-medium text-gray-700"
            >
              Amount (NPR)
            </label>
            <input
              id="amount"
              type="number"
              value={amount}
              readOnly
              className="w-full p-2 mt-1 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
          <div className="mb-4">
            <label
              htmlFor="productName"
              className="block text-sm font-medium text-gray-700"
            >
              Item Name
            </label>
            <input
              id="productName"
              value={productName}
              readOnly
              className="w-full p-2 mt-1 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
          <div className="mb-4">
            <label
              htmlFor="transactionId"
              className="block text-sm font-medium text-gray-700"
            >
              Transaction ID
            </label>
            <input
              id="transactionId"
              value={transactionId}
              readOnly
              className="w-full p-2 mt-1 border border-gray-300 rounded-md bg-gray-100"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-blue-300"
            disabled={isLoading || !amount || !productName || !transactionId}
          >
            {isLoading ? "Processing..." : "Pay with eSewa"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EsewaPayment;
