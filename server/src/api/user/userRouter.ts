import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { Router } from "express";
import { StatusCodes } from "http-status-codes";
import { z } from "zod";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
// import { authRateLimiter } from "@/common/middleware/authRateLimiter";
import { verifyJWT } from "@/common/middleware/verifyJWT";
import { checkRole } from "@/common/middleware/verifyRole";
import { validateRequest } from "@/common/utils/httpHandler";
import { Role } from "@/generated/prisma/enums";
import { userController } from "./userController";
import {
	ChangePasswordSchema,
	CreateUserSchema,
	ForgotPasswordSchema,
	LoginResponseSchema,
	LoginUserSchema,
	RefreshSessionResponseSchema,
	RefreshTokenSchema,
	ResetPasswordSchema,
	UpdateUserSchema,
	UserResponseSchema,
	userSchema,
} from "./userModel";

export const userRegistry = new OpenAPIRegistry();
export const userRouter: Router = Router();

userRegistry.register("User", userSchema);

userRegistry.registerComponent("securitySchemes", "bearerAuth", {
	type: "http",
	scheme: "bearer",
	bearerFormat: "JWT",
});

const bearerAuth = [{ bearerAuth: [] }];
const idParam = [
	{
		name: "id",
		in: "path" as const,
		required: true,
		schema: { type: "string" as const, format: "uuid" },
	},
];

// ─────────────────────────────────────────────
// STATIC AUTH ROUTES  (must come before /:id)
// ─────────────────────────────────────────────

// POST /users/register
userRegistry.registerPath({
	method: "post",
	path: "/users/register",
	summary: "Register a new user",
	tags: ["User"],
	request: {
		body: {
			required: true,
			content: { "application/json": { schema: CreateUserSchema } },
		},
	},
	responses: createApiResponse(
		UserResponseSchema,
		"User created successfully",
		StatusCodes.CREATED,
	),
});
userRouter.post(
	"/register",
	validateRequest(CreateUserSchema),
	userController.createUser,
);

// POST /users/login
userRegistry.registerPath({
	method: "post",
	path: "/users/login",
	summary: "Authenticate and obtain tokens",
	tags: ["User"],
	request: {
		body: {
			required: true,
			content: { "application/json": { schema: LoginUserSchema } },
		},
	},
	responses: createApiResponse(
		LoginResponseSchema,
		"Login successful",
		StatusCodes.OK,
	),
});
userRouter.post(
	"/login",
	// authRateLimiter,
	validateRequest(LoginUserSchema),
	userController.loginUser,
);

// POST /users/refresh
userRegistry.registerPath({
	method: "post",
	path: "/users/refresh",
	summary: "Rotate refresh token and obtain a new access token",
	tags: ["User"],
	request: {
		body: {
			required: true,
			content: { "application/json": { schema: RefreshTokenSchema } },
		},
	},
	responses: createApiResponse(
		RefreshSessionResponseSchema,
		"Session refreshed successfully",
		StatusCodes.OK,
	),
});
userRouter.post(
	"/refresh",
	// authRateLimiter,
	validateRequest(RefreshTokenSchema),
	userController.refreshSession,
);

// POST /users/logout
userRegistry.registerPath({
	method: "post",
	path: "/users/logout",
	summary: "Revoke refresh token and invalidate access token",
	tags: ["User"],
	security: bearerAuth,
	request: {
		body: {
			required: true,
			content: { "application/json": { schema: RefreshTokenSchema } },
		},
	},
	responses: createApiResponse(
		z.null(),
		"Logged out successfully",
		StatusCodes.OK,
	),
});
userRouter.post(
	"/logout",
	// authRateLimiter,
	verifyJWT,
	validateRequest(RefreshTokenSchema),
	userController.logoutUser,
);

// POST /users/forgot-password
userRegistry.registerPath({
	method: "post",
	path: "/users/forgot-password",
	summary: "Request a password reset link",
	tags: ["User"],
	request: {
		body: {
			required: true,
			content: { "application/json": { schema: ForgotPasswordSchema } },
		},
	},
	responses: createApiResponse(
		z.null(),
		"Reset link sent (if email exists)",
		StatusCodes.OK,
	),
});
userRouter.post(
	"/forgot-password",
	// authRateLimiter,
	validateRequest(ForgotPasswordSchema),
	userController.forgotPassword,
);

// PATCH /users/reset-password/:token
userRegistry.registerPath({
	method: "patch",
	path: "/users/reset-password/{token}",
	summary: "Reset password using the emailed token",
	tags: ["User"],
	parameters: [
		{
			name: "token",
			in: "path",
			required: true,
			schema: { type: "string" },
			description: "One-time reset token from the password reset email",
		},
	],
	request: {
		body: {
			required: true,
			content: { "application/json": { schema: ResetPasswordSchema } },
		},
	},
	responses: createApiResponse(
		z.null(),
		"Password reset successfully",
		StatusCodes.OK,
	),
});
// Express verb matches OpenAPI: PATCH
userRouter.patch(
	"/reset-password/:token",
	// authRateLimiter,
	validateRequest(ResetPasswordSchema),
	userController.resetPassword,
);

// GET /users/me
userRegistry.registerPath({
	method: "get",
	path: "/users/me",
	summary: "Get the currently authenticated user",
	tags: ["User"],
	security: bearerAuth,
	responses: createApiResponse(
		UserResponseSchema,
		"Current user retrieved",
		StatusCodes.OK,
	),
});
userRouter.get("/me", verifyJWT, userController.getMe);

// PATCH /users/me/change-password
userRegistry.registerPath({
	method: "patch",
	path: "/users/me/change-password",
	summary: "Change password for the currently authenticated user",
	tags: ["User"],
	security: bearerAuth,
	request: {
		body: {
			required: true,
			content: { "application/json": { schema: ChangePasswordSchema } },
		},
	},
	responses: createApiResponse(
		z.null(),
		"Password changed successfully",
		StatusCodes.OK,
	),
});
userRouter.patch(
	"/me/change-password",
	// authRateLimiter,
	verifyJWT,
	validateRequest(ChangePasswordSchema),
	userController.changePassword,
);

// ─────────────────────────────────────────────
// ADMIN — /users (list) and /users/:id
// ─────────────────────────────────────────────

// GET /users
userRegistry.registerPath({
	method: "get",
	path: "/users",
	summary: "Get all users (Admin only)",
	tags: ["User"],
	security: bearerAuth,
	responses: createApiResponse(
		UserResponseSchema.array(),
		"Users retrieved successfully",
		StatusCodes.OK,
	),
});
userRouter.get(
	"/",
	verifyJWT,
	checkRole([Role.ADMIN]),
	userController.getAllUsers,
);

// GET /users/:id
userRegistry.registerPath({
	method: "get",
	path: "/users/{id}",
	summary: "Get user by ID (Admin only)",
	tags: ["User"],
	security: bearerAuth,
	parameters: idParam,
	responses: createApiResponse(
		UserResponseSchema,
		"User retrieved successfully",
		StatusCodes.OK,
	),
});
userRouter.get(
	"/:id",
	verifyJWT,
	checkRole([Role.ADMIN]),
	userController.getUserById,
);

// PUT /users/:id
userRegistry.registerPath({
	method: "put",
	path: "/users/{id}",
	summary: "Update a user by ID (Admin only)",
	tags: ["User"],
	security: bearerAuth,
	parameters: idParam,
	request: {
		body: {
			required: true,
			content: { "application/json": { schema: UpdateUserSchema } },
		},
	},
	responses: createApiResponse(
		UserResponseSchema,
		"User updated successfully",
		StatusCodes.OK,
	),
});
userRouter.put(
	"/:id",
	verifyJWT,
	checkRole([Role.ADMIN]),
	validateRequest(UpdateUserSchema),
	userController.updateUser,
);

// DELETE /users/:id
userRegistry.registerPath({
	method: "delete",
	path: "/users/{id}",
	summary: "Soft-delete a user by ID (Admin only)",
	tags: ["User"],
	security: bearerAuth,
	parameters: idParam,
	responses: createApiResponse(
		UserResponseSchema,
		"User deleted successfully",
		StatusCodes.OK,
	),
});
userRouter.delete(
	"/:id",
	verifyJWT,
	checkRole([Role.ADMIN]),
	userController.deleteUser,
);
