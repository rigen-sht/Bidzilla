const CryptoJS = require('crypto-js');

function generateEsewaSignature(secretKey, message) {
  const hash = CryptoJS.HmacSHA256(message, secretKey);
  return CryptoJS.enc.Base64.stringify(hash);
}

module.exports = generateEsewaSignature;