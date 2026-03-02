import { Schema, model } from "mongoose";
import validator from "validator";

const cartSchema = new Schema({
  product: {
    type: Schema.Types.ObjectId,
    ref: "Product",
    required: [true, "購物車沒有商品"],
  },
  quantity: {
    type: Number,
    min: 1,
    required: [true, "購物車的商品數量有誤"],
  },
});

const orderSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "缺少使用者ID"],
    },
    orderItems: {
      type: [cartSchema],
      validate: {
        validator(value) {
          return value.length > 0;
        },
        message: "訂單不能為空",
      },
    },
    note: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["待處理", "已確認", "已出貨", "已完成", "已取消"],
      default: "待處理",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export default model("Order", orderSchema, "orders");
