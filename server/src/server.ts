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

const corsOptions = {
  origin: function(origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
    if (!origin || env.CORS_ORIGIN.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST','DELETE','PUT','PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization','X-Requested-With'],
  exposedHeaders: ['Content-Length', 'X-Foo'],
  credentials: true, 
};
app.use(cors(corsOptions));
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

// Swagger UI (only at /api-docs and /api-docs/swagger.json)
app.use("/api-docs", openAPIRouter);

// 404 JSON for any unmatched route
app.use((req, res) => {
	res.status(404).json({
		success: false,
		message: `Route not found: ${req.method} ${req.originalUrl}`,
		data: null,
		statusCode: 404,
	});
});

// Error handlers
app.use(errorHandler());

export { app };
