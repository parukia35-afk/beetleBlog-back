import { Router } from "express";
import * as comment from "../controllers/comment.js";
import * as auth from "../middlewares/auth.js";

const router = Router()

// 建立留言
router.post('/',auth.token,comment.createComment)
// 讀取特定目標留言
router.get('/:target',comment.getCommentsByTarget)
// 刪除留言
router.delete('/:id',auth.token,comment.removeComment)

export default router