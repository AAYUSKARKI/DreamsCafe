import fs from "node:fs";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
	cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
	api_key: process.env.CLOUDINARY_API_KEY,
	api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadOnCloudinary = async (
	localFilePath: string | undefined,
): Promise<{ secure_url: string } | null> => {
	try {
		if (!localFilePath) return null;

		// Upload the file to Cloudinary
		const response = await cloudinary.uploader.upload(localFilePath, {
			resource_type: "auto",
			transformations: [{ quality: "70", fetch_format: "auto" }],
		});

		// File uploaded successfully
		console.log("File uploaded on Cloudinary:", response.url);
		return { secure_url: response.secure_url };
	} catch (error) {
		console.error("Error uploading file to Cloudinary:", error);
		if (localFilePath) {
			fs.unlinkSync(localFilePath); // Remove the locally saved temporary file
		}
		console.log(error);
		return null;
	}
};

export { uploadOnCloudinary };
