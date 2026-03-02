import Article from "../models/article.js";
import { StatusCodes } from "http-status-codes";
import { v2 as cloudinary } from "cloudinary";
import validator from "validator";

// 1. 抓取資料庫中所有出現過的物種標籤 (不重複)
export const aboutSpecies = async (req, res) => {
  try {
    // 即使 aboutSpecies 是陣列，distinct 依然會幫你把所有文章的陣列「攤平」並找出唯一值
    // 例如：文章 A 有 ['鋸鍬'], 文章 B 有 ['鋸鍬', '大鍬'] -> 會回傳 ['鋸鍬', '大鍬']
    const result = await Article.distinct("aboutSpecies");
    res.status(StatusCodes.OK).json({ result });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "伺服器錯誤" });
  }
};

// 2. 建立文章
export const createArticle = async (req, res) => {
  try {
    const result = await Article.create({
      ...req.body,
      image: req.file?.filename || "", // 封面圖 Cloudinary ID
    });
    res.status(StatusCodes.OK).json({
      message: "文章建立成功",
      result,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const key = Object.keys(error.errors)[0];
      res
        .status(StatusCodes.BAD_REQUEST)
        .json({ message: error.errors[key].message });
    } else {
      res
        .status(StatusCodes.INTERNAL_SERVER_ERROR)
        .json({ message: "伺服器錯誤" });
    }
  }
};

// 3. 獲取所有文章清單 (給前台卡片用，排除龐大的 content 欄位)
export const getPublishedArticles = async (req, res) => {
  try {
    // 關鍵亮點：使用 .select('-content')
    // 這樣在抓清單時不會抓到萬字長文的 HTML，讓 API 回應速度快 10 倍！
    const result = await Article.find({ display: true }).select("-content");
    res.status(StatusCodes.OK).json({ result });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "伺服器錯誤" });
  }
};

export const getAllArticles = async (req, res) => {
  try {
    const result = await Article.find();
    res.status(StatusCodes.OK).json({ result });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "伺服器錯誤" });
  }
};

// 4. 根據 ID 獲取單篇文章內容 (給文章內頁用，這時才抓 content)
export const getByArticleId = async (req, res) => {
  try {
    const result = await Article.findById(req.params.id);
    if (!result) {
      return res.status(StatusCodes.NOT_FOUND).json({ message: "找不到文章" });
    }
    res.status(StatusCodes.OK).json({ result });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "伺服器錯誤" });
  }
};

export const uploadImage = async (req, res) => {
  try {
    // 💡 拼接 Cloudinary 圖片完整網址
    const imageUrl = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/${req.file.filename}`;

    res.status(StatusCodes.OK).json({
      success: true,
      result: imageUrl, // 這裡傳回網址
    });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "圖片上傳失敗" });
  }
};

// 刪除文章
export const removeArticle = async (req, res) => {
  try {
    if (!validator.isMongoId(req.params.id)) {
      throw new Error("ID");
    }
    const result = await Article.findById(req.params.id).orFail(
      new Error("ID"),
    );

    if (result.image && result.image.length > 0) {
      // 先刪圖片
      try {
        await cloudinary.uploader.destroy(result.image);
      } catch (cloudinaryError) {
        console.error("Cloudinary 刪除圖片失敗:", cloudinaryError);
      }
    }

    await result.deleteOne(); // 再刪文章
    res.status(StatusCodes.OK).json({ message: "刪除成功" });
  } catch (error) {
    console.error("DELETE_ARTICLE_ERROR:", error);
    if (error.message === "ID") {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ message: "找不到該貼文" });
    }
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "伺服器錯誤，刪除失敗",
      error: error.message,
    });
  }
};

// 編輯文章
export const editArticle = async (req, res) => {
  try {
    if (!validator.isMongoId(req.params.id)) {
      throw new Error("ID");
    }
    const result = await Article.findById(req.params.id).orFail(
      new Error("ID"),
    );
    if (req.file) { // 如果有新圖
      if (result.image) { // 如果有舊圖，先刪掉
        await cloudinary.uploader.destroy(result.image);
      }
      result.image = req.file.filename;
    }
    result.set(req.body);
    await result.save();
    res.status(StatusCodes.OK).json({ message: "文章更新成功" });
  } catch (error) {
    if (error.name === "ValidationError") {
      const key = Object.keys(error.errors)[0];
      const message = error.errors[key].message;
      res.status(StatusCodes.BAD_REQUEST).json({ message });
    } else if (error.message === "ID") {
      res.status(StatusCodes.NOT_FOUND).json({
        message: "找不到文章",
      });
    } else {
      res
        .status(StatusCodes.INTERNAL_SERVER_ERROR)
        .json({ message: "伺服器錯誤" });
    }
  }
};
