const mongoose = require("mongoose");

const ContactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, match: /^[0-9]{10}$/ },
    email: { type: String, required: true, lowercase: true, trim: true },
    message: { type: String, required: true, maxlength: 2000 }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Contact || mongoose.model("Contact", ContactSchema);
 