import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { userRouter } from "@/api/user/userRouter";
import { openAPIRouter } from "@/api-docs/openAPIRouter";
import errorHandler from "@/common/middleware/errorHandler";
import rateLimiter from "@/common/middleware/rateLimiter";
import { env } from "@/common/utils/envConfig";
import { categoryRouter } from "./api/category/categoryRouter";
import { healthCheckRouter } from "./api/healthCheck/healthCheckRouter";
import { menuItemRouter } from "./api/menuItem/menuItemRouter";
import { orderRouter } from "./api/order/orderRouter";

const app: Express = express();

// Set the application to trust the reverse proxy
app.set("trust proxy", true);

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
// Middleware
app.use(helmet());
if (env.NODE_ENV !== "development") {
	app.use(rateLimiter); // Apply rate limiter in non-development environments
}

// Routes
app.use("/health-check", healthCheckRouter);
app.use("/users", userRouter);
app.use("/categories", categoryRouter);
app.use("/menu-items", menuItemRouter);
app.use("/orders", orderRouter);

// Swagger UI
app.use(openAPIRouter);

// Error handlers
app.use(errorHandler());

export { app };
