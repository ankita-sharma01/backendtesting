require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const multer = require("multer");
const mongoose = require("mongoose");
const { body, validationResult } = require("express-validator");
const nodemailer = require("nodemailer");

const Contact = require("./src/models/Contact");

const app = express();
const upload = multer(); // parse FormData

// middleware
app.use(helmet());
app.use(morgan("dev"));
app.use(cors({ origin: process.env.CLIENT_ORIGIN.split(","), credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// connect Mongo
if (process.env.MONGO_URI) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB connected"))
    .catch((err) => {
    console.error("❌ Mongo error:", err.message);
    process.exit(1); // stop app if DB not available
  });
}

// health check
app.get("/api/health", (req, res) => res.json({ ok: true }));
// ✅ rate limiter (apply only on contact form)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 requests
  message: "Too many requests, please try again later."
});
app.use("/api/contact", limiter);
// contact form route
app.post(
  "/api/contact",
  upload.none(),
  [
    body("name").isLength({ min: 2 }),
    body("phone").matches(/^[0-9]{10}$/),
    body("email").isEmail(),
    body("message").isLength({ min: 5 })
  ],
  async (req, res) => {
    const errors = validationResult(req);
   if (!errors.isEmpty()) {
      return res.status(400).json({
        ok: false,
        errors: errors.array().map(err => ({ field: err.param, msg: err.msg }))
      });
    }

    const { name, phone, email, message } = req.body;

    // save to db
    let saved = null;
    if (mongoose.connection.readyState === 1) {
      saved = await Contact.create({ name, phone, email, message });
    }

    // send mail (optional)
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      });
      await transporter.sendMail({
        from: process.env.FROM_EMAIL,
        to: process.env.TO_EMAIL,
        subject: "New Contact Form Submission",
        text: `Name: ${name}\nPhone: ${phone}\nEmail: ${email}\nMessage:\n${message}`
      });
    }

    res.status(201).json({ ok: true, id: saved?._id || null });
  }
);

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`🚀 API running at http://localhost:${port}`));
