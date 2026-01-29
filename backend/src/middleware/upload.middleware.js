import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "eventr/events", // Folder in Cloudinary
    allowed_formats: ["jpg", "png", "jpeg", "webp"],
    transformation: [{ width: 800, height: 600, crop: "limit" }],
  },
});

const upload = multer({ 
  storage: storage,
  limits: {
    fieldSize: 25 * 1024 * 1024, // 25MB for text fields (JSON with Base64)
    fileSize: 10 * 1024 * 1024,  // 10MB for uploaded files
  }
});

export default upload;
