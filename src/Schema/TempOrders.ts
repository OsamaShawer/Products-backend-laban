import { Document, Schema, model } from "mongoose";

interface OrderInterface extends Document {
  brick400: number; // Done
  brick800: number; // Done
  cheese1kg: number; // Done
  milk500: number; // Done
  milk1kg: number; // Done
  yougurt500: number; // Done
  yougurt1kg: number; // Done
}

const orderSchema: Schema = new Schema({
  brick400: { type: String, required: false },
  brick800: { type: String, required: false },
  cheese1kg: { type: String, required: false },
  milk500: { type: String, required: false },
  milk1kg: { type: String, required: false },
  yougurt1kg: { type: String, required: false },
  yougurt500: { type: String, required: false },
});

const OrdersTemp = model<OrderInterface>("OrdersTemp", orderSchema);

export default OrdersTemp;
