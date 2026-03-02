import { Router } from "express";
import * as daily from '../controllers/daily.js'
import * as auth from '../middlewares/auth.js'
import  upload from '../middlewares/upload.js'

const router = Router()

router.post('/',auth.token,auth.admin,upload,daily.createDaily)
router.patch('/:id',auth.token,auth.admin,upload,daily.updateDaily)
router.get('/',daily.getAllDaily)
router.delete('/:id',auth.token,auth.admin,daily.removeDaily)

export default router