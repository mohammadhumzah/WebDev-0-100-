import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Present for email/password users
    passwordHash: {
      type: String,
      default: null,
    },
    // Present for Google OIDC users (the `sub` claim from id_token)
    googleSub: {
      type: String,
      unique: true,
      sparse: true,
    },
    // Tracks which methods the user has linked: ["local"], ["google"], or both
    authProviders: {
      type: [String],
      enum: ["local", "google"],
      default: [],
    },
    // Optional: store only if you request Calendar/Contacts OAuth access
    googleCalendarToken: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
