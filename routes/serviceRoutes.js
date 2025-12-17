// routes/serviceRoutes.js
import express from "express";
import multer from "multer";
import fs from "fs";
import {
  addService,
  updateService,
  deleteService,
  getServices,
  getServiceById,
} from "../controllers/serviceController.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "./uploads";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

router.post("/", upload.any(), addService);
router.put("/:id", upload.any(), updateService);
router.delete("/:id", deleteService);
router.get("/", getServices);
router.get("/:id", getServiceById);

export default router;