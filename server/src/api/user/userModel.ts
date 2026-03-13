import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { Role } from "@/generated/prisma/enums";

extendZodWithOpenApi(z);

// ─────────────────────────────────────────────
// SHARED VALIDATORS
// ─────────────────────────────────────────────

const passwordSchema = z
	.string()
	.min(8, "Password must be at least 8 characters")
	.max(72, "Password must be under 72 characters") // bcrypt limit
	.regex(/[A-Z]/, "Password must contain at least one uppercase letter")
	.regex(/[a-z]/, "Password must contain at least one lowercase letter")
	.regex(/[0-9]/, "Password must contain at least one number")
	.openapi({ example: "Secure@123" });

const emailSchema = z
	.string()
	.email("Invalid email address")
	.max(255)
	.transform((e) => e.toLowerCase().trim())
	.openapi({ example: "john.doe@example.com" });

// ─────────────────────────────────────────────
// BASE SCHEMA
// ─────────────────────────────────────────────

export const userSchema = z
	.object({
		id: z.string().uuid().openapi({
			description: "Unique identifier for the user",
			example: "123e4567-e89b-12d3-a456-426655440000",
		}),
		createdAt: z.date().openapi({
			description: "Timestamp when the user was created",
			type: "string",
			format: "date-time",
		}),
		updatedAt: z.date().openapi({
			description: "Timestamp when the user was last updated",
			type: "string",
			format: "date-time",
		}),
		deletedAt: z.date().nullable().openapi({
			description: "Soft-delete timestamp",
			type: "string",
			format: "date-time",
		}),
		name: z.string().min(1).max(100).openapi({
			description: "Full name of the user",
			example: "John Doe",
		}),
		email: emailSchema,
		password: z.string().openapi({ description: "Hashed password" }),
		role: z.enum(Role).openapi({
			description: "Role of the user",
			example: "USER",
		}),
		isActive: z.boolean().openapi({
			description: "Whether the user account is active",
			example: true,
		}),
		authVersion: z.number().int().openapi({
			description: "Incremented on logout/password change to invalidate tokens",
			example: 1,
		}),
		forgotPasswordToken: z.string().nullable().openapi({
			description: "Password reset token",
		}),
		forgotPasswordTokenExpiresAt: z.date().nullable().openapi({
			description: "Expiry time for password reset token",
			type: "string",
			format: "date-time",
		}),
	})
	.openapi("User");

// ─────────────────────────────────────────────
// CREATE
// ─────────────────────────────────────────────

export const CreateUserSchema = z
	.object({
		name: z
			.string()
			.min(1, "Name is required")
			.max(100, "Name must be under 100 characters")
			.trim()
			.openapi({ example: "John Doe" }),
		email: emailSchema,
		password: passwordSchema,
		role: z.enum(Role).default("USER").openapi({ example: "USER" }),
		isActive: z.boolean().default(true).openapi({ example: true }),
	})
	.openapi("CreateUser");

// ─────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────

export const LoginUserSchema = z
	.object({
		email: emailSchema,
		password: z
			.string()
			.min(1, "Password is required")
			.openapi({ example: "Secure@123" }),
	})
	.openapi("LoginUser");

// ─────────────────────────────────────────────
// UPDATE
// ─────────────────────────────────────────────

export const UpdateUserSchema = z
	.object({
		name: z
			.string()
			.min(1)
			.max(100)
			.trim()
			.optional()
			.openapi({ example: "Jane Doe" }),
		email: emailSchema.optional(),
		role: z.enum(Role).optional().openapi({ example: "CASHIER" }),
		isActive: z.boolean().optional().openapi({ example: false }),
	})
	.refine((data) => Object.keys(data).length > 0, {
		message: "At least one field must be provided for update",
	})
	.openapi("UpdateUser");

// ─────────────────────────────────────────────
// PASSWORD OPERATIONS
// ─────────────────────────────────────────────

export const ForgotPasswordSchema = z
	.object({
		email: emailSchema,
	})
	.openapi("ForgotPassword");

export const ResetPasswordSchema = z
	.object({
		password: passwordSchema,
	})
	.openapi("ResetPassword");

export const ChangePasswordSchema = z
	.object({
		currentPassword: z
			.string()
			.min(1, "Current password is required")
			.openapi({ example: "OldPass@123" }),
		newPassword: passwordSchema,
	})
	.refine((data) => data.currentPassword !== data.newPassword, {
		message: "New password must be different from current password",
		path: ["newPassword"],
	})
	.openapi("ChangePassword");

// ─────────────────────────────────────────────
// TOKENS
// ─────────────────────────────────────────────

export const RefreshTokenSchema = z
	.object({
		refreshToken: z.string().min(1, "Refresh token is required").openapi({
			example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxx.xxxxx",
		}),
	})
	.openapi("RefreshToken");

// ─────────────────────────────────────────────
// RESPONSES
// ─────────────────────────────────────────────

export const UserResponseSchema = z
	.object({
		id: z.string().uuid(),
		name: z.string(),
		email: z.string().email(),
		role: z.enum(Role),
		isActive: z.boolean(),
	})
	.openapi("UserResponse");

export const LoginResponseSchema = z
	.object({
		accessToken: z.string().openapi({
			description: "Short-lived JWT access token",
			example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxx.xxxxx",
		}),
		refreshToken: z.string().openapi({
			description: "Long-lived token used to obtain new access tokens",
			example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.yyyyy.yyyyy",
		}),
		user: UserResponseSchema,
	})
	.openapi("LoginResponse");

export const RefreshSessionResponseSchema = z
	.object({
		accessToken: z.string().openapi({
			example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxx.xxxxx",
		}),
		refreshToken: z.string().openapi({
			example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.yyyyy.yyyyy",
		}),
	})
	.openapi("RefreshSessionResponse");

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type User = z.infer<typeof userSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type LoginUser = z.infer<typeof LoginUserSchema>;
export type UpdateUser = z.infer<typeof UpdateUserSchema>;
export type UserResponse = z.infer<typeof UserResponseSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
export type ForgotPassword = z.infer<typeof ForgotPasswordSchema>;
export type ResetPassword = z.infer<typeof ResetPasswordSchema>;
export type ChangePassword = z.infer<typeof ChangePasswordSchema>;
export type RefreshToken = z.infer<typeof RefreshTokenSchema>;
