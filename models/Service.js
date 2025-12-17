// models/Service.js
import mongoose from "mongoose";

const contentSchema = new mongoose.Schema({
  title: { type: String },
  type: { type: String, enum: ["regular", "yellowBanner", "imageCards"], default: "regular" },
  layout: { type: String, enum: ["left", "right"], default: "left" },
  titleColor: { type: String, default: "#000000" },
  bgColor: { type: String, default: "#ffffff" },
  description: { type: String },
  bulletPoints: [{ type: String }],
  image: { type: String },
  icon: { type: String },
  subSections: {
    title: { type: String },
    items: [{
      title: { type: String },
      description: { type: String }
    }]
  },
  cards: [{
    title: { type: String },
    icon: { type: String },
    points: [{ type: String }]
  }]
});

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    contents: [contentSchema],
  },
  { timestamps: true }
);

const Service = mongoose.model("Service", serviceSchema);
export default Service;