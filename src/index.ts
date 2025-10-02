import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import User from "./Schema/user";
import Auth from "./Schema/Auth";
import bcrypt, { hash } from "bcrypt";
import nodemailer from "nodemailer";
import e from "express";


const transporter = nodemailer.createTransport({
  host: "smtp-relay.brevo.com", // Brevo SMTP host
  port: 587, // Brevo SMTP port
  secure: false, // true for 465, false for other ports
  auth: {
    user: "944089001@smtp-brevo.com", // usually your Brevo email
    pass: "xtOL5PzDwUFpE20G", // your Brevo SMTP password
  },
});
const app = express();
const PORT = 3000;

mongoose
  .connect("mongodb://localhost:27017/products")
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err);
  });

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.get("/", (req, res) => {
  res.send("Hello, World!");
});

const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

app.post("/register", async (req, res) => {
  const { supermarketName, email, password, phoneNumber } = req.body;
  const code = generateCode();
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    if (await User.findOne({ email }))
      return res.status(400).json({ message: "Email already exists" });
    else if (await Auth.findOne({ email })) await Auth.deleteOne({ email });
    // const creation = await User.create({ email, password: hashedPassword });
    if (code) {
      const existingAuth = await Auth.create({ supermarketName, email, hashedPassword, code, phoneNumber });
    }
    try {
      await transporter.sendMail({
        from: '"ألبان أبو الباشا" <osamashawar7@gmail.com>',
        to: email,
        subject: `Your Verification Code: ${code}`,
        // text: "Hello world?",
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; background: #f4f6f8; padding: 40px;">
            <div style="max-width: 500px; margin: auto; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); padding: 32px;">
              <h2 style="color: #2d3748; text-align: center; margin-bottom: 24px;">Welcome to Alban Abu Al-Basha</h2>
              <p style="font-size: 16px; color: #4a5568; text-align: center;">
                Thank you for registering! Please use the verification code below to complete your sign up:
              </p>
              <div style="background: #edf2f7; border-radius: 6px; padding: 20px; margin: 24px 0; text-align: center;">
                <span style="font-size: 32px; letter-spacing: 8px; color: #e53e3e; font-weight: bold;">${code}</span>
              </div>
              <p style="font-size: 14px; color: #718096; text-align: center;">
                If you did not request this, please ignore this email.
              </p>
              <hr style="margin: 32px 0; border: none; border-top: 1px solid #e2e8f0;">
              <p style="font-size: 12px; color: #a0aec0; text-align: center;">
                &copy; ${new Date().getFullYear()} Alban Abu Al-Basha. All rights reserved.
              </p>
            </div>
          </div> `,
      });
    } catch (error) {
      console.error("MongoDB Connection Error: ", error);
      return res
        .status(500)
        .json({ message: "Failed to send verification email", error: error });
    }
    res.status(201).json({ message: "Succeed to fill data" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error: " + error, email, password,  });
  }
});

app.post("/auth-code", async (req, res) => {
  const { code } = req.body;
  try {
    const authRecord = await Auth.findOne({ code: String(code) });
    if (!authRecord) {
      return res.status(400).json({
        message:
          (await Auth.find({})) +
          " " +
          (await Auth.findOne({ code: code.trim() })),
      });
    }
    // Check if user already exists
    const existingUser = await User.findOne({ email: authRecord.email });
    if (existingUser) {
      return res.status(400).json({ message: "User already verified" });
    }

    // Move user to main User collection
    const newUser = await User.create({
      supermarketName: authRecord.supermarketName,
      phoneNumber: authRecord.phoneNumber,
      email: authRecord.email,
      password: authRecord.hashedPassword,
    });

    // Optional: remove the auth record

    await Auth.deleteOne({ _id: authRecord._id });
    res.status(200);
  } catch (error) {
    console.error("/auth-code Error during verification:", error);
    res
      .status(500)
      .json({ message: "/auth-code Internal server error: " + error + " " + await Auth.findOne({ code }) });
  }
});

interface Cookie {
  email: string
}

app.post("/sign-in", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Email is not registered" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(400).json({ message: "Wrong Password" });
    }

    // ✅ set cookie AND send response once
    res
      .cookie("email", email, {
        httpOnly: true,
        secure: false,
        maxAge: 1000 * 60 * 60 * 24 * 30,
      })
      .status(200)
      .json({ message: "Signed In", id: user._id });

  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error });
  }
});


app.get("/check-cookie", async (req, res) => {
  const email = req.cookies.email;

  if (!email) {
    return res.status(400).json({ message: "Need to sign in" });
  } else {
    return res.status(200).json({ email });
  }
});

app.listen(PORT, async () => {
  console.log("Working on port " + PORT);
});

// End Of File