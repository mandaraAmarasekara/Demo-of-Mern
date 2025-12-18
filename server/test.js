// server/test-smtp.js
require('dotenv').config();
const nodemailer = require('nodemailer');

(async () => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
  });

  transporter.verify((err, ok) => {
    if (err) console.error("verify err:", err);
    else console.log("verify ok:", ok);
  });

  try {
    const info = await transporter.sendMail({
      from: `"Test" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: "SMTP test",
      text: "hello"
    });
    console.log("sendMail ok", info);
  } catch (err) {
    console.error("sendMail error", err);
  }
})();
