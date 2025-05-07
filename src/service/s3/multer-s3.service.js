import multer from "multer";
import multerS3 from "multer-s3";
import { s3Client } from "./commands.js";

const bucketName = process.env.AWS_S3_BUCKET_NAME;

export const upload = multer({
  storage: multerS3({
    s3: s3Client,
    bucket: bucketName,
    contentType: multerS3.AUTO_CONTENT_TYPE,
    key: (req, file, cb) => {
      const user_id = req?.user?.id ? req.user.id : "temp_user";
      const uniqueSuffix = `application-${Date.now()}-${Math.round(
        Math.random() * 1e9
      )}`;
      cb(
        null,
        `BookingManagment/users/${user_id}/discount_applications/${uniqueSuffix}-${file.originalname}`
      );
    },
  }),

  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, and PDF files are allowed"), false);
    }
  },

  // ✅ Optional: limit file size (e.g., 10 MB)
  limits: { fileSize: 10 * 1024 * 1024 },
});
