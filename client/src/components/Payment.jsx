import React from 'react';

const Payment = () => {
  const payWithEsewa = async () => {
    // Call your backend to generate signature
    const res = await fetch('/api/payment/generate-signature');
    const data = await res.json();

    // Create form dynamically
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';

    // Add all fields from backend
    Object.keys(data).forEach(key => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = data[key];
      form.appendChild(input);
    });

    // Submit form
    document.body.appendChild(form);
    form.submit();
  };

  return (
    <div>
      <h1>Buy Product (eSewa Test)</h1>
      <button onClick={payWithEsewa}>Buy Now</button>
    </div>
  );
};

export default Payment;
