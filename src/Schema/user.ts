import mongoose from "mongoose";

interface IUser {
  supermarketName: string;
  phoneNumber: string;
  email: string;
  password: string;
}

const userSchema = new mongoose.Schema({
  supermarketName: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

const User = mongoose.model<IUser>("User", userSchema);

export default User;