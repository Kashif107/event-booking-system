const QRCode = require("qrcode");

/**
 * Generates a QR code (base64 data URL) that encodes a JSON payload
 * used later at check-in to verify the booking.
 */
const generateQR = async (payload) => {
  const data = JSON.stringify(payload);
  const qrDataUrl = await QRCode.toDataURL(data, {
    errorCorrectionLevel: "H",
    margin: 1,
    width: 300,
  });
  return qrDataUrl;
};

module.exports = generateQR;
