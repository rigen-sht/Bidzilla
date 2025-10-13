import crypto from "crypto";

const SECRET_KEY = "8gBm/:&EnhH.1/q"; // eSewa test key

// This function creates a signature and full payload for eSewa form
export const getEsewaPaymentHash = ({
  total_amount,
  transaction_uuid,
  product_code,
  success_url,
  failure_url,
  amount,
  tax_amount,
  product_service_charge,
  product_delivery_charge,
}) => {
  const signed_field_names = "total_amount,transaction_uuid,product_code";

  const dataToSign = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`;
  const hmac = crypto.createHmac("sha256", SECRET_KEY);
  hmac.update(dataToSign);
  const signature = hmac.digest("base64");

  return {
    amount,
    tax_amount,
    total_amount,
    product_service_charge,
    product_delivery_charge,
    product_code,
    transaction_uuid,
    success_url,
    failure_url,
    signed_field_names,
    signature,
  };
};
