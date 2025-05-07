import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client, createS3Command } from "./commands.js";
import Logger from "../../utils/logger.js";

export class S3Service {
  s3Client;
  constructor() {
    this.s3Client = s3Client
  }

  checkFileExistance = async (key) => {
    try {
      const command = createS3Command("headObject", key)
      await this.s3Client.send(command);
      return true;
    } catch (error) {
      Logger.error(error?.name)
      return error?.name === "NotFound" ? false : error;
    }
  };

  getFile = async (key) => {
    try {
      const fileExistance = await this.checkFileExistance(key);
      if (!fileExistance) return "File not found in s3";
      const command = createS3Command("getObject", key)
      const url = await getSignedUrl(this.s3Client, command, {
        expiresIn: 36000,
      });
      return url;
    } catch (error) {
      throw new Error(error?.message);
    }
  };

  deleteFile = async (key) => {
    try {
      const isFileExists = await this.checkFileExistance(key);
      if(!isFileExists) return "File not found!";
      const command = createS3Command("deleteObject", key)
      const response = await this.s3Client.send(command);
      // console.log("response: ", response);
      return response;
    } catch (error) {
      // console.log("error: ", error);
      throw new Error(error?.message);
    }
  };

  listAllFiles = async () => {
    try {
      const command = createS3Command("ListObjects")
      const files = await this.s3Client.send(command);
      if (!files.Contents) return "No files found";
      // console.log("files.Contents: ", files.Contents);
      return files.Contents;
    } catch (error) {
      // console.log("error: ", error);
      throw new Error(error?.message);
    }
  };

  putFile = async (key, body, contentType = "application/octet-stream", acl = "private") => {
    try {
      // If body is an object with Body property, use it directly
      const uploadParams = typeof body === 'object' && body.Body ?
        body :
        { Body: body, ContentType: contentType };

      // Convert buffer to Uint8Array to prevent streaming issues
      if (Buffer.isBuffer(uploadParams.Body)) {
        uploadParams.Body = new Uint8Array(uploadParams.Body);
      }

      // console.log("Uploading file with params:", {
      //   key,
      //   contentType: uploadParams.ContentType,
      //   bodyType: uploadParams.Body.constructor.name
      // });

      const command = createS3Command("putObject", key, uploadParams);
      const response = await this.s3Client.send(command);
      console.log("File uploaded successfully:", response);
      return response;
    } catch (error) {
      console.error("Upload error: ", error);
      throw error; // Throw the original error to preserve stack trace
    }
  };
}
