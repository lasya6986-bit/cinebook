
require("dotenv").config();

if (process.env.USE_GOOGLE_DNS === "true") {
  const dns = require("dns");
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}



const mongoose = require("mongoose");
const User = require("../models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error("Admin credentials missing from .env");
    }

    const existingAdmin = await User.findOne({
      email: email.toLowerCase()
    });

    if (existingAdmin) {
      console.log("Admin account already exists");
      return;
    }

    await User.create({
      name: "CineBook Admin",
      email: email.toLowerCase(),
      password,
      role: "admin"
    });

    console.log("Admin created successfully");

  } catch (error) {
    console.log("Admin creation failed:", error.message);

  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();