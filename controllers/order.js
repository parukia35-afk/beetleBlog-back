import Order from "../models/order.js";
import { StatusCodes } from "http-status-codes";

export const createOrder = async (req, res) => {
  try {
    if (req.user.cart.length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        message: "購物車內沒有商品，無法結帳",
      });
    }
    await Order.create({
      user: req.user._id,
      orderItems: req.user.cart,
      note: req.body.note || "",
    });
    req.user.cart = [];
    await req.user.save();
    res.status(StatusCodes.OK).json({
      message: "訂單已成功建立",
    });
  } catch (error) {
    console.log(error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "伺服器錯誤" });
  }
};

// 取得所有訂單
export const getAllOrders = async (req, res) => {
  try {
    const result = await Order.find()
      .populate("user", "account")
      .populate("orderItems.product")
      .sort({ createdAt: -1 });

    res.status(StatusCodes.OK).json({ result });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "伺服器錯誤" });
  }
};

// 管理員改變訂單狀態
export const updateStatus = async (req, res) => {
  try {
    const result = await Order.findByIdAndUpdate(req.params.id, req.body);
    if (!result)
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ message: "找不到該訂單" });
    res.status(StatusCodes.OK).json({ message: "訂單狀態更新成功" });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "伺服器錯誤",
    });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const result = await Order.find({ user: req.user._id })
      .populate("orderItems.product")
      .sort({ createdAt: -1 });
    res.status(StatusCodes.OK).json({ result });
  } catch (error) {
    console.log(error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "伺服器錯誤" });
  }
};
