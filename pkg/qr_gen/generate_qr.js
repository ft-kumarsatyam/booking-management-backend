import QRCode from 'qrcode'
import fs from 'fs'
import path from 'path';
import { fileURLToPath } from 'url';
import Booking from '../../src/models/Bookings/vmsbBookings.js'
import { S3Service } from "../../src/service/s3/s3.service.js";
import dotenv from "dotenv";
dotenv.config();

const BaseUrl = process.env.APP_URL

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class QRService {
  s3Service;
  constructor() {
    this.s3Service = new S3Service();
  }

  static createFullFilePath(link) {
    if (!link) {
      throw new Error("Both 'link' must be provided.");
    }
    return `${BaseUrl}/uploads/${link}`
  }
  static async updateBookingDetialsUrl(data){
    const { id , url }= data
    let bookingdetails =  await Booking.findOne({ where:{ id } })
    bookingdetails.qr_code_link = url
    await bookingdetails.save()
  }
   static async generateQRCodeToFile(data, type = "qr") {
    const user_id = data.user_id;
    const timestamp = Date.now();
    const filename = `${data.booking_id || "booking"}_${timestamp}.png`;
    const uploadDir = type === "invoice" ? "invoice" : "qr";
    const key = `BookingManagment/users/${user_id}/${uploadDir}/${filename}`;

    const jsonString = JSON.stringify(data);
    const s3Service = new S3Service();

    try {
      // Generate QR code as buffer
      // console.log("Generating QR code for booking:", data.booking_id);
      const buffer = await QRCode.toBuffer(jsonString, {
        type: "png",
        margin: 2,
        width: 300,
        errorCorrectionLevel: 'H' // Highest error correction level
      });

      // Store the image locally
      // const localUploadDirPath = path.join(__dirname, '../../public/uploads', uploadDir);
      // if (!fs.existsSync(localUploadDirPath)) {
      //   fs.mkdirSync(localUploadDirPath, { recursive: true });
      // }
      // const localFilePath = path.join(localUploadDirPath, filename);
      // await fs.promises.writeFile(localFilePath, buffer);
      // console.log("✅ QR code saved locally:", localFilePath);

      // Upload to S3 with proper content type and public-read ACL
      // console.log("Uploading QR code to S3:", key);
      // console.log("buffer:", key);
      await s3Service.putFile(key, {
        Body: buffer,
        ContentType: "image/png",
        ACL: "public-read" // Make the file publicly accessible
      });

      // Generate public URL
      const publicUrl = `https://s3.${process.env.AWS_S3_REGION}.amazonaws.com/${process.env.AWS_S3_BUCKET_NAME}/${key}`;
      
      // console.log("Generated public URL:", publicUrl)
      // console.log("✅ QR code generated and uploaded successfully");
      return {
        success: true,
        key,
        url: publicUrl,
        message: "QR code generated and uploaded successfully"
      };
    } catch (error) {
      // console.error("❌ QR code generation failed:", error.message);
      return {
        success: false,
        error: error.message,
        key: null,
        url: null
      };
    }
  }
}


export default QRService;
