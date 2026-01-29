import User from "../models/User.model.js";
import { hashPassword, comparePassword } from "../utils/hash.js";
import { generateToken } from "../utils/jwt.js";

/**
 * SIGN UP (already done)
 */
export const signup = async (req, res) => {
  try {
    const { email, phone, password } = req.body;

    if (!email || !phone || !password) {
      return res.status(400).json({
        message: "Email, phone and password are required",
      });
    }

    const emailExists = await User.findOne({ where: { email } });
    if (emailExists) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const phoneExists = await User.findOne({ where: { phone } });
    if (phoneExists) {
      return res.status(409).json({ message: "Phone number already registered" });
    }

    const password_hash = await hashPassword(password);

    await User.create({
      email,
      phone,
      password_hash,
      whatsapp_verified: false,
    });

    return res.status(201).json({
      message: "Signup successful. Please sign in.",
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * SIGN IN
 */
export const signin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1️⃣ Validate input
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // 2️⃣ Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 3️⃣ Compare password
    const isPasswordValid = await comparePassword(
      password,
      user.password_hash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 4️⃣ Generate JWT
    const token = generateToken({
      userId: user.user_id,
      email: user.email,
    });

    // 5️⃣ Check profile completeness
    const needsProfile =
      !user.full_name ||
      !user.date_of_birth ||
      !user.language_preference;

    return res.status(200).json({
      token,
      user: {
        id: user.user_id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
      needsProfile,
    });
  } catch (error) {
    console.error("Signin error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
