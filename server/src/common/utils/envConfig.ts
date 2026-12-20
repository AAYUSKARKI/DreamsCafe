import dotenv from "dotenv";
import { z } from "zod";

// Load .env file
dotenv.config();

const envSchema = z.object({
	// Infrastructure
	NODE_ENV: z
		.enum(["development", "test", "production"])
		.default("development"),
	PORT: z.coerce.number().default(3000),
	HOST: z.string().default("localhost"),

	// Security
	ACCESS_TOKEN_SECRET: z
		.string()
		.min(32, "ACCESS_TOKEN_SECRET must be at least 32 chars"),
	REFRESH_TOKEN_SECRET: z
		.string()
		.min(32, "REFRESH_TOKEN_SECRET must be at least 32 chars"),
	REFRESH_TOKEN_EXPIRES_IN: z.string().default("7d"),
	ACCESS_TOKEN_EXPIRES_IN: z.string().default("15m"),

	// CORS and Base URL
	CORS_ORIGIN: z
    .string()
    .transform((val) => val.split(",")) // Split the string into an array
    .pipe(z.array(z.url())),   // Ensure every item in that array is a valid URL
	BASE_URL: z.url(),

	// Rate Limiting
	COMMON_RATE_LIMIT_WINDOW_MS: z.coerce.number(),
	COMMON_RATE_LIMIT_MAX_REQUESTS: z.coerce.number(),
	AUTH_RATE_LIMIT_MAX_REQUESTS: z.coerce.number(),
	AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number(),

	// Cloudinary
	CLOUDINARY_CLOUD_NAME: z.string(),
	CLOUDINARY_API_KEY: z.string(),
	CLOUDINARY_API_SECRET: z.string(),

	// Database
	DATABASE_URL: z.string().url(),

	// Email
	EMAIL: z.email(),
	EMAIL_PASSWORD: z.string().min(8, "EMAIL_PASSWORD must be at least 8 chars"),
});

// Validate process.env
const _env = envSchema.safeParse(process.env);

if (!_env.success) {
	console.error("❌ Invalid environment variables:", _env.error.format());
	process.exit(1);
}

export const env = _env.data;
