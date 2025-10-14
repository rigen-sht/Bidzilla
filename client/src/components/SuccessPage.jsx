import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import api from '../utils/axios';

const SuccessPage = () => {
  const [status, setStatus] = useState('Verifying payment...');
  const [error, setError] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        const params = new URLSearchParams(location.search);
        const method = params.get('method');
        const txAmt = params.get('txAmt');
        let transaction_uuid = params.get('transaction_uuid');

        console.log('Raw Success page query params:', { method, txAmt, transaction_uuid });

        if (method !== 'esewa' || !transaction_uuid) {
          console.error('Invalid or missing payment data:', { method, transaction_uuid });
          setError('Invalid payment data');
          return;
        }

        // Clean transaction_uuid (remove ?data=... suffix)
        const cleanUuidMatch = transaction_uuid.match(/^txn_\d+_[a-f0-9-]+/);
        transaction_uuid = cleanUuidMatch ? cleanUuidMatch[0] : transaction_uuid;
        console.log('Cleaned transaction_uuid:', transaction_uuid);

        if (!transaction_uuid.startsWith('txn_') || transaction_uuid.includes('?')) {
          console.error('Invalid transaction_uuid after cleaning:', transaction_uuid);
          setError('Invalid transaction UUID format');
          return;
        }

        // Verify payment with backend
        const response = await api.post('/api/payment/verify-esewa', {
          transaction_uuid,
        });

        console.log('Verification response:', response.data);
        setStatus(`Payment verified successfully! Amount: ${txAmt} NPR`);
      } catch (err) {
        console.error('Verification error:', err.response?.data || err.message);
        setError(`${err.response?.data?.error || 'Payment verification failed'}${err.response?.data?.details ? `: ${err.response.data.details}` : ''}`);
      }
    };

    verifyPayment();
  }, [location]);

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-md shadow-md max-w-md w-full">
        <h2 className="text-2xl font-bold text-center text-gray-900">Payment Status</h2>
        {error ? (
          <div className="text-red-500 bg-red-50 p-2 rounded mb-4">{error}</div>
        ) : (
          <p className="text-center text-green-600 mt-4">{status}</p>
        )}
        <Link
          to="/"
          className="block w-full text-center bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 mt-4"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default SuccessPage;