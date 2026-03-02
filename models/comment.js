import {Schema,model}from 'mongoose'

const commentSchema = new Schema({
  user:{
    type:Schema.Types.ObjectId,
    ref:"User",
    required:[true,'留言缺少對應帳號']
  },
  target:{
    type:String, // 存文章ID 或 BEKUWA_RECORDS
    required:[true,'留言缺少對應目標'],
    index:true
  },
  content:{
    type:String,
    required:[true,'缺少留言內容'],
    maxlength:[500,'留言不得超過500字']
  }
},{
  timestamps:true,
  versionKey:false,
})

export default model('Comment',commentSchema,'comments')