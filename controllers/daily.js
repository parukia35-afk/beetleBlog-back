import Daily from "../models/daily.js";
import { StatusCodes } from "http-status-codes";
import cloudinary from "../cloudinary/cloudinary.js";
import validator from "validator";

export const createDaily = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        message: "日常蟲事一定要搭配一張圖!",
      });
    }
    const result = new Daily({ ...req.body, image: req.file.filename });
    await result.save();
    res.status(StatusCodes.CREATED).json({
      result,
    });
  } catch (error) {
    console.log(error);
    if (error.name === "ValidationError") {
      const key = Object.keys(error.errors)[0];
      const message = error.errors[key].message;
      res.status(StatusCodes.BAD_REQUEST).json({
        message,
      });
    } else {
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        message: "伺服器錯誤",
      });
    }
  }
};

export const getAllDaily = async (req, res) => {
  try {
    const result = await Daily.find().sort({ createdAt: -1 });
    res.status(StatusCodes.OK).json({ result });
  } catch (error) {
    console.log(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "伺服器錯誤",
    });
  }
};

export const updateDaily = async (req, res) => {
  try {
    if (!validator.isMongoId(req.params.id)) {
      throw new Error("ID");
    }
    const result = await Daily.findById(req.params.id).orFail(new Error("ID"));

    if (req.file) {
      await cloudinary.uploader.destroy(result.image);
      result.image = req.file.filename;
    }
    result.set(req.body);
    await result.save();
    res.status(StatusCodes.OK).json({
      result,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const key = Object.keys(error.errors)[0];
      const message = error.errors[key].message;
      res.status(StatusCodes.BAD_REQUEST).json({
        message,
      });
    } else if (error.message === "ID") {
      res.status(StatusCodes.NOT_FOUND).json({
        message: "找不到該貼文",
      });
    } else {
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        message: "伺服器錯誤",
      });
    }
  }
};

export const removeDaily = async (req, res) => {
  try {
    if (!validator.isMongoId(req.params.id)) {
      throw new Error("ID");
    }
    const result = await Daily.findById(req.params.id).orFail(new Error("ID"));
    await cloudinary.uploader.destroy(result.image);
    await result.deleteOne();
    res.status(StatusCodes.OK).json({ message: "刪除成功" });
  } catch (error) {
    if (error.message === "ID") {
      res.status(StatusCodes.NOT_FOUND).json({
        message: "找不到該貼文",
      });
    }
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "刪除失敗" });
  }
};
