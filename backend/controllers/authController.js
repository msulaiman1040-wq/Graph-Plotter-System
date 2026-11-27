const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function createToken(user) {
  return jwt.sign(
    { userId: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

async function register(req, res) {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: "Username, email and password are required." });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: "Password must contain at least 6 characters." });
  }

  const existing = await User.findOne({
    $or: [{ username: username.trim() }, { email: email.trim().toLowerCase() }]
  });

  if (existing) {
    return res.status(409).json({ message: "Username or email is already registered." });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    username: username.trim(),
    email: email.trim().toLowerCase(),
    passwordHash
  });

  return res.status(201).json({
    message: "Registration successful.",
    token: createToken(user),
    user: {
      id: user._id,
      username: user.username,
      email: user.email
    }
  });
}

async function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  const user = await User.findOne({ username: username.trim() });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: "Incorrect username or password." });
  }

  return res.json({
    message: "Login successful.",
    token: createToken(user),
    user: {
      id: user._id,
      username: user.username,
      email: user.email
    }
  });
}

async function me(req, res) {
  res.json({
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email
    }
  });
}

module.exports = { register, login, me };
