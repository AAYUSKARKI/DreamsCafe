import { rateLimit } from "express-rate-limit";
import { env } from "../utils/envConfig";

export const authRateLimiter = rateLimit({
	legacyHeaders: true,
	standardHeaders: true,

	limit: env.AUTH_RATE_LIMIT_MAX_REQUESTS,

	windowMs: 60 * 1000 * env.AUTH_RATE_LIMIT_WINDOW_MS,

	message: {
		success: false,
		message: `Too many authentication attempts from this IP, please try again in ${env.AUTH_RATE_LIMIT_WINDOW_MS} minutes.`,
		data: null,
	},
});
