import { Schema, model } from "mongoose";
import cloudinary from "../cloudinary/cloudinary.js";

const dailySchema = new Schema(
  {
    content: {
      type: String,
      required: [true, "內容必填"],
      trim: true,
    },
    image: {
      type: String,
      required: [true, "圖片必填"],
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

dailySchema.virtual("imageUrl").get(function () {
  const daily = this
  return cloudinary.url(daily.image);
});

export default model("Daily", dailySchema,'dailies');