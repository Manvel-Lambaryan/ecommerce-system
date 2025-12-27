const express = require("express");
const { readJson, writeJson } = require("../utils/json");
const { v4: uuid } = require("uuid");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
require("dotenv").config();

const router = express.Router();
const PATH = "./data/users.json";
const JWT_SECRET = process.env.API_KEY;

router.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const users = readJson(PATH);

  const exists = users.find((u) => u.email === email);
  if (exists) {
    return res.status(400).json({ message: "Email already exists" });
  }

  const passHash = await bcrypt.hash(password, 10);

  const user = {
    id: uuid(),
    email,
    passHash,
    role: "customer",
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  writeJson(PATH, users);

  res.status(201).json({ message: "User created successfully" });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const users = readJson(PATH);

  const findUser = users.find((u) => u.email === email);
  if (!findUser) {
    return res.status(404).json({ message: "User not found" });
  }

  const isMatch = await bcrypt.compare(password, findUser.passHash);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign(
    { id: findUser.id, role: findUser.role },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  

  res.json({ token });
});

module.exports = router;
