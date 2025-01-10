const mongoose = require("mongoose");

const formSchema = new mongoose.Schema({
  ClientID: {
    type: mongoose.Schema.Types.ObjectId, // Reference to the Client model
    required: true,
    ref: "Client",
  },
  serviceName: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ClientServiceManagement", // Use the actual model name
  },

  singleTextLine: {
    type: String,
    required: false,
  },
  number: {
    type: String, // Change the type to `String` if you want an empty string as default
    required: false,
  },

  email: {
    type: String,
    required: false,
    match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
  },
  paragraphText: {
    type: String,
    required: false,
  },
  name: {
    type: String,
    required: false,
  },
  phone: {
    type: String,
    required: false,
    match: [/^\d{10}$/, "Phone number must be 10 digits"],
  },
  address: {
    type: String,
    required: false,
  },
  date: {
    type: Date,
    required: false,
  },
  url: {
    type: String,
    required: false,
    // match: [
    //   /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/,
    //   "Please enter a valid URL",
    // ],
  },

  password: {
    type: String,
    required: false,
    validate: {
      validator: function (value) {
        // Allow empty strings or enforce minimum length for non-empty strings
        return value === "" || (value && value.length >= 8);
      },
      message: "Password must be at least 8 characters long",
    },
  },

  documentAttach: {
    type: String,
    required: false,
  },
  sliderValue: {
    type: Number,
    required: false,
    min: 0,
    max: 100,
  },
  file: {
    type: String,
    required: false,
  },
  divider: {
    type: String,
    required: false,
  },
  renewalPreferences: {
    type: Boolean,
    required: false,
    default: false, // Default is manual renewal
  },
  serviceName: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Form", // Replace "Form" with the correct service model
  },
});

module.exports = mongoose.model("Document", formSchema);
