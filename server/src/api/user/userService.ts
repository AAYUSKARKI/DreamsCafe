import crypto from "node:crypto";
import bcrypt from "bcrypt";
import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { sendEmailService } from "@/common/services/emailService";
import { env } from "@/common/utils/envConfig";
import logger from "@/common/utils/logger";
import { ServiceResponse } from "@/common/utils/serviceResponse";
import type {
	ChangePassword,
	CreateUser,
	ForgotPassword,
	LoginResponse,
	LoginUser,
	ResetPassword,
	UpdateUser,
	UserResponse,
} from "./userModel";
import { UserRepository } from "./userRepository";

const BCRYPT_ROUNDS = 12;

export class UserService {
	private userRepository: UserRepository;

	constructor(userRepository: UserRepository = new UserRepository()) {
		this.userRepository = userRepository;
	}

	// ─────────────────────────────────────────────
	// CREATE
	// ─────────────────────────────────────────────

	async createUser(
		data: CreateUser,
	): Promise<ServiceResponse<UserResponse | null>> {
		try {
			const existing = await this.userRepository.findUserByEmail(data.email);
			if (existing) {
				return ServiceResponse.failure(
					"An account with this email already exists",
					null,
					StatusCodes.CONFLICT,
				);
			}

			const hashedPassword = await bcrypt.hash(data.password, BCRYPT_ROUNDS);
			const user = await this.userRepository.createUser({
				...data,
				password: hashedPassword,
			});

			return ServiceResponse.success<UserResponse>(
				"User created successfully",
				user,
				StatusCodes.CREATED,
			);
		} catch (error) {
			logger.error("Error creating user:", error);
			return ServiceResponse.failure(
				"Error creating user",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// AUTH
	// ─────────────────────────────────────────────

	async loginUser(
		data: LoginUser,
		ip?: string,
		userAgent?: string,
	): Promise<ServiceResponse<LoginResponse | null>> {
		try {
			const user = await this.userRepository.findUserByEmail(data.email);

			// Use constant-time comparison to prevent user enumeration
			if (!user) {
				await bcrypt.hash("dummy-to-prevent-timing-attack", BCRYPT_ROUNDS);
				return ServiceResponse.failure(
					"Invalid credentials",
					null,
					StatusCodes.UNAUTHORIZED,
				);
			}

			const passwordMatch = await bcrypt.compare(data.password, user.password);
			if (!passwordMatch) {
				return ServiceResponse.failure(
					"Invalid credentials",
					null,
					StatusCodes.UNAUTHORIZED,
				);
			}

			if (!user.isActive) {
				return ServiceResponse.failure(
					"Your account has been deactivated. Please contact support.",
					null,
					StatusCodes.FORBIDDEN,
				);
			}

			const accessToken = jwt.sign(
				{
					userId: user.id,
					role: user.role,
					version: user.authVersion,
					jti: uuidv4(),
				},
				env.ACCESS_TOKEN_SECRET,
				{
					expiresIn:
						env.ACCESS_TOKEN_EXPIRES_IN as jwt.SignOptions["expiresIn"],
				},
			);

			const refreshToken = jwt.sign(
				{ userId: user.id, role: user.role, jti: uuidv4() },
				env.REFRESH_TOKEN_SECRET,
				{
					expiresIn:
						env.REFRESH_TOKEN_EXPIRES_IN as jwt.SignOptions["expiresIn"],
				},
			);

			const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
			await this.userRepository.createRefreshToken(
				user.id,
				refreshToken,
				expiresAt,
				ip,
				userAgent,
			);

			const {
				password,
				forgotPasswordToken,
				forgotPasswordTokenExpiresAt,
				...safeUser
			} = user;

			return ServiceResponse.success<LoginResponse>(
				"Login successful",
				{ user: safeUser, accessToken, refreshToken },
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error logging in user:", error);
			return ServiceResponse.failure(
				"Error logging in user",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async refreshSession(
		refreshToken: string,
		ip?: string,
		userAgent?: string,
	): Promise<
		ServiceResponse<{ accessToken: string; refreshToken: string } | null>
	> {
		try {
			const tokenRecord =
				await this.userRepository.findValidRefreshToken(refreshToken);

			if (!tokenRecord) {
				return ServiceResponse.failure(
					"Invalid or revoked refresh token",
					null,
					StatusCodes.FORBIDDEN,
				);
			}

			if (tokenRecord.expiresAt < new Date()) {
				await this.userRepository.revokeSingleToken(refreshToken);
				return ServiceResponse.failure(
					"Refresh token has expired. Please log in again.",
					null,
					StatusCodes.FORBIDDEN,
				);
			}

			if (!tokenRecord.user.isActive) {
				await this.userRepository.revokeAllUserTokens(tokenRecord.user.id);
				return ServiceResponse.failure(
					"Your account has been deactivated.",
					null,
					StatusCodes.FORBIDDEN,
				);
			}

			// Security: revoke all tokens if IP changed
			if (ip && tokenRecord.ip && ip !== tokenRecord.ip) {
				logger.warn(
					`SECURITY: IP mismatch on token ${tokenRecord.id}. Expected ${tokenRecord.ip}, got ${ip}`,
				);
				await this.userRepository.revokeAllUserTokens(tokenRecord.user.id);
				return ServiceResponse.failure(
					"Suspicious location change detected. Please log in again.",
					null,
					StatusCodes.FORBIDDEN,
				);
			}

			// Security: revoke all tokens if user-agent changed
			if (
				userAgent &&
				tokenRecord.userAgent &&
				userAgent !== tokenRecord.userAgent
			) {
				logger.warn(
					`SECURITY: User-agent mismatch on token ${tokenRecord.id}.`,
				);
				await this.userRepository.revokeAllUserTokens(tokenRecord.user.id);
				return ServiceResponse.failure(
					"Suspicious device change detected. Please log in again.",
					null,
					StatusCodes.FORBIDDEN,
				);
			}

			// Token rotation: revoke old, issue new
			await this.userRepository.revokeSingleToken(refreshToken);

			const newRefreshToken = jwt.sign(
				{
					userId: tokenRecord.user.id,
					role: tokenRecord.user.role,
					jti: uuidv4(),
				},
				env.REFRESH_TOKEN_SECRET,
				{
					expiresIn:
						env.REFRESH_TOKEN_EXPIRES_IN as jwt.SignOptions["expiresIn"],
				},
			);

			const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
			await this.userRepository.createRefreshToken(
				tokenRecord.user.id,
				newRefreshToken,
				expiresAt,
				ip,
				userAgent,
			);

			const accessToken = jwt.sign(
				{
					userId: tokenRecord.user.id,
					role: tokenRecord.user.role,
					version: tokenRecord.user.authVersion,
					jti: uuidv4(),
				},
				env.ACCESS_TOKEN_SECRET,
				{
					expiresIn:
						env.ACCESS_TOKEN_EXPIRES_IN as jwt.SignOptions["expiresIn"],
				},
			);

			return ServiceResponse.success(
				"Session refreshed successfully",
				{ accessToken, refreshToken: newRefreshToken },
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error refreshing session:", error);
			return ServiceResponse.failure(
				"Error refreshing session",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async logoutUser(
		refreshToken: string,
		accessToken: string,
	): Promise<ServiceResponse<null>> {
		try {
			const decoded = jwt.decode(accessToken) as {
				userId?: string;
				exp?: number;
				jti?: string;
			} | null;

			if (!decoded?.userId) {
				return ServiceResponse.failure(
					"Invalid access token",
					null,
					StatusCodes.UNAUTHORIZED,
				);
			}

			await this.userRepository.secureLogout(decoded.userId, refreshToken);

			return ServiceResponse.success("Logout successful", null, StatusCodes.OK);
		} catch (error) {
			logger.error("Error logging out user:", error);
			return ServiceResponse.failure(
				"Error logging out user",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// READ
	// ─────────────────────────────────────────────

	async getUserById(
		userId: string,
	): Promise<ServiceResponse<UserResponse | null>> {
		try {
			const user = await this.userRepository.findById(userId);
			if (!user) {
				return ServiceResponse.failure(
					"User not found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}
			return ServiceResponse.success<UserResponse>(
				"User retrieved successfully",
				user,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error finding user:", error);
			return ServiceResponse.failure(
				"Error finding user",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async getAllUsers(): Promise<ServiceResponse<UserResponse[] | null>> {
		try {
			const users = await this.userRepository.getAllUsers();
			return ServiceResponse.success<UserResponse[]>(
				"Users retrieved successfully",
				users,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error finding users:", error);
			return ServiceResponse.failure(
				"Error finding users",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// MUTATIONS
	// ─────────────────────────────────────────────

	async updateUser(
		userId: string,
		data: UpdateUser,
	): Promise<ServiceResponse<UserResponse | null>> {
		try {
			const existing = await this.userRepository.findById(userId);
			if (!existing) {
				return ServiceResponse.failure(
					"User not found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}

			// If email is being changed, check for conflicts
			if (data.email && data.email !== existing.email) {
				const conflict = await this.userRepository.findUserByEmail(data.email);
				if (conflict) {
					return ServiceResponse.failure(
						"Email is already in use",
						null,
						StatusCodes.CONFLICT,
					);
				}
			}

			const updated = await this.userRepository.updateUser(userId, data);
			return ServiceResponse.success<UserResponse>(
				"User updated successfully",
				updated,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error updating user:", error);
			return ServiceResponse.failure(
				"Error updating user",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async deleteUser(
		userId: string,
	): Promise<ServiceResponse<UserResponse | null>> {
		try {
			const existing = await this.userRepository.findById(userId);
			if (!existing) {
				return ServiceResponse.failure(
					"User not found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}

			// Revoke all active sessions on deletion
			await this.userRepository.revokeAllUserTokens(userId);
			const deleted = await this.userRepository.deleteUser(userId);

			return ServiceResponse.success<UserResponse>(
				"User deleted successfully",
				deleted,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error deleting user:", error);
			return ServiceResponse.failure(
				"Error deleting user",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// PASSWORD
	// ─────────────────────────────────────────────

	async forgotPassword(data: ForgotPassword): Promise<ServiceResponse<null>> {
		try {
			const user = await this.userRepository.findUserByEmail(data.email);

			// Always return success to prevent user enumeration
			if (!user || !user.isActive) {
				return ServiceResponse.success(
					"If this email exists, a reset link has been sent.",
					null,
					StatusCodes.OK,
				);
			}

			const resetToken = crypto.randomBytes(32).toString("hex");
			const resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 min

			await this.userRepository.createPasswordResetToken(
				user.id,
				resetToken,
				resetTokenExpiry,
			);

			await sendEmailService.sendResetPasswordEmail(data.email, resetToken);

			return ServiceResponse.success(
				"If this email exists, a reset link has been sent.",
				null,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error in forgot password:", error);
			return ServiceResponse.failure(
				"Error processing request",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async resetPassword(
		token: string,
		data: ResetPassword,
	): Promise<ServiceResponse<null>> {
		try {
			const user = await this.userRepository.findUserByResetToken(token);
			if (!user) {
				return ServiceResponse.failure(
					"Invalid or expired reset token",
					null,
					StatusCodes.BAD_REQUEST,
				);
			}

			const hashedPassword = await bcrypt.hash(data.password, BCRYPT_ROUNDS);

			// updatePassword clears the token and bumps authVersion atomically
			await this.userRepository.updatePassword(user.id, hashedPassword);

			// Revoke all active sessions — user must re-login after reset
			await this.userRepository.revokeAllUserTokens(user.id);

			return ServiceResponse.success(
				"Password reset successfully. Please log in with your new password.",
				null,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error resetting password:", error);
			return ServiceResponse.failure(
				"Error resetting password",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async changePassword(
		userId: string,
		data: ChangePassword,
	): Promise<ServiceResponse<null>> {
		try {
			const user = await this.userRepository.findByIdWithPassword(userId);
			if (!user) {
				return ServiceResponse.failure(
					"User not found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}

			const passwordMatch = await bcrypt.compare(
				data.currentPassword,
				user.password,
			);
			if (!passwordMatch) {
				return ServiceResponse.failure(
					"Current password is incorrect",
					null,
					StatusCodes.UNAUTHORIZED,
				);
			}

			const hashedPassword = await bcrypt.hash(data.newPassword, BCRYPT_ROUNDS);

			// updatePassword bumps authVersion — all existing tokens invalidated
			await this.userRepository.updatePassword(userId, hashedPassword);

			// Revoke all refresh tokens — user must re-login on other devices
			await this.userRepository.revokeAllUserTokens(userId);

			return ServiceResponse.success(
				"Password changed successfully. Please log in again.",
				null,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error changing password:", error);
			return ServiceResponse.failure(
				"Error changing password",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}
}

export const userService = new UserService();
