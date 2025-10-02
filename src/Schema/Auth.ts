// Importing libraries to work with
import mongoose from "mongoose";
import styled from "@emotion/styled";

// Making system to walk with

interface Interfaceauth {
  supermarketName: string;
  phoneNumber: string;
  email: string;
  hashedPassword: string;
  code: string;
}

// Making 

const authSchema = new mongoose.Schema<Interfaceauth>({
  supermarketName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  hashedPassword: { type: String, required: true }, 
  code: { type: String, required: true },
  phoneNumber: { type: String, required: true },
});

const Auth = mongoose.model<Interfaceauth>("Auth", authSchema);

export default Auth;
