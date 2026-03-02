import { Router } from "express";
import * as article from "../controllers/article.js";
import * as auth from "../middlewares/auth.js";
import upload from "../middlewares/upload.js";

const router = Router();

router.get("/", article.getPublishedArticles); // 文章一覽載入已發布文章
router.get("/all", auth.token,auth.admin,article.getAllArticles); // 文章一覽載入已發布文章
router.get("/:id", article.getByArticleId); // 載入單一文章全部內容

router.post("/", auth.token, auth.admin, upload, article.createArticle); // 發文章

router.get("/aboutSpecies",article.aboutSpecies) // 後台或前台抓取分類標籤

router.delete('/:id',auth.token,auth.admin,article.removeArticle)

router.patch("/:id",auth.token,auth.admin,upload,article.editArticle)

// 專門處理編輯器內的插圖上傳，不存入資料庫，只回傳 Cloudinary 網址
router.post('/upload', auth.token, auth.admin, upload, article.uploadImage)
export default router;
