import Comment from "../models/comment.js";
import { StatusCodes } from "http-status-codes";
import validator from "validator";

// 建立留言(一旦建立留言完成，後端馬上把新建立的留言回送回前端，如此可省去前端要再一次fetch所有留言而造成卡頓)
export const createComment = async (req, res) => {
  try {
    const result = await Comment.create({
      user: req.user._id,
      target: req.body.target,
      content: req.body.content,
    });
    const populated = await result.populate("user", "account");
    res.status(StatusCodes.OK).json({
      message: "留言建立成功",
      result: populated,
    });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "伺服器錯誤" });
  }
};

// 讀取特定目標的留言
export const getCommentsByTarget = async (req, res) => {
  try {
    const result = await Comment.find({ target: req.params.target })
      .populate("user", "account")
      .sort({ createdAt: -1 });
    res.status(StatusCodes.OK).json({
      message: "讀取留言完成",
      result,
    });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "伺服器錯誤" });
  }
};

// 刪除留言
export const removeComment = async (req, res) => {
  try {
    if (!validator.isMongoId(req.params.id)) throw new Error("ID");

    const result = await Comment.findById(req.params.id).orFail(
      new Error("ID"),
    );
    // 刪留言的人須為本人或管理員
    if (result.user.toString() !== req.user._id.toString() && req.user.role !== "user") {
      return res.status(StatusCodes.FORBIDDEN).json({ message: "權限不足" });
    }
    await result.deleteOne();
    res.status(StatusCodes.OK).json({ message: "刪除成功" });
  } catch (error) {
    if (error.message === "ID") {
      res.status(StatusCodes.NOT_FOUND).json({ message: "找不到該留言" });
    } else {
      res
        .status(StatusCodes.INTERNAL_SERVER_ERROR)
        .json({ message: "伺服器錯誤" });
    }
  }
};
