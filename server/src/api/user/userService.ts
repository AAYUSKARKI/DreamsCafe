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
	CreateUser,
	ForgotPassword,
	LoginResponse,
	LoginUser,
	ResetPassword,
	UpdateUser,
	UserResponse,
} from "./userModel";
import { UserRepository } from "./userRepository";

export class UserService {
	private userRepository: UserRepository;

	constructor(userRepository: UserRepository = new UserRepository()) {
		this.userRepository = userRepository;
	}

	async createUser(
		data: CreateUser,
	): Promise<ServiceResponse<UserResponse | null>> {
		try {
			const userExists = await this.userRepository.findUserByEmail(data.email);
			if (userExists) {
				return ServiceResponse.failure(
					"User already exists",
					null,
					StatusCodes.CONFLICT,
				);
			}

			const hashedPassword = await bcrypt.hash(data.password, 10);
			const user = await this.userRepository.createUser({
				...data,
				password: hashedPassword,
			});

			return ServiceResponse.success<UserResponse>(
				"User created successfully",
				user,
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

	async loginUser(
		data: LoginUser,
		ip?: string,
		userAgent?: string,
	): Promise<ServiceResponse<LoginResponse | null>> {
		try {
			const user = await this.userRepository.findUserByEmail(data.email);
			if (!user) {
				return ServiceResponse.failure(
					"User not found",
					null,
					StatusCodes.NOT_FOUND,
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
					"User Account is Inactive",
					null,
					StatusCodes.UNAUTHORIZED,
				);
			}

			const refreshToken = jwt.sign(
				{ userId: user.id, role: user.role, jti: uuidv4() },
				env.REFRESH_TOKEN_SECRET,
				{
					expiresIn:
						env.REFRESH_TOKEN_EXPIRES_IN as jwt.SignOptions["expiresIn"],
				},
			);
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
			const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

			await this.userRepository.createRefreshToken(
				user.id,
				refreshToken,
				expiresAt,
				ip,
				userAgent,
			);

			const { password, ...userWithoutPassword } = user;

			return ServiceResponse.success<LoginResponse>(
				"Login successful",
				{ user: userWithoutPassword, accessToken, refreshToken },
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
			const refreshTokenData =
				await this.userRepository.findValidRefreshToken(refreshToken);
			if (!refreshTokenData || refreshTokenData.revoked) {
				return ServiceResponse.failure(
					"Invalid refresh token",
					null,
					StatusCodes.FORBIDDEN,
				);
			}

			if (refreshTokenData.expiresAt < new Date()) {
				await this.userRepository.revokeSingleToken(refreshToken);
				return ServiceResponse.failure(
					"Refresh token expired",
					null,
					StatusCodes.FORBIDDEN,
				);
			}

			if (!refreshTokenData.user.isActive) {
				await this.userRepository.revokeSingleToken(refreshToken);
				return ServiceResponse.failure(
					"User Account is Inactive",
					null,
					StatusCodes.UNAUTHORIZED,
				);
			}

			if (ip && refreshTokenData.ip && ip !== refreshTokenData.ip) {
				console.warn(
					`SECURITY ALERT: IP changed for token ${refreshTokenData.id}. Old IP: ${refreshTokenData.ip}, New IP: ${ip}`,
				);
				await this.userRepository.revokeAllUserTokens(refreshTokenData.user.id);
				return ServiceResponse.failure(
					"Suspicious location change detected. Re-login required.",
					null,
					StatusCodes.FORBIDDEN,
				);
			}

			if (
				userAgent &&
				refreshTokenData.userAgent &&
				userAgent !== refreshTokenData.userAgent
			) {
				console.warn(
					`SECURITY ALERT: User Agent changed for token ${refreshTokenData.id}. Old User Agent: ${refreshTokenData.userAgent}, New User Agent: ${userAgent}`,
				);
				await this.userRepository.revokeAllUserTokens(refreshTokenData.user.id);
				return ServiceResponse.failure(
					"Suspicious device change detected. Re-login required.",
					null,
					StatusCodes.FORBIDDEN,
				);
			}

			await this.userRepository.revokeSingleToken(refreshToken);

			const newRefreshToken = jwt.sign(
				{
					userId: refreshTokenData.user.id,
					role: refreshTokenData.user.role,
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
				refreshTokenData.user.id,
				newRefreshToken,
				expiresAt,
				ip,
				userAgent,
			);
			const accessToken = jwt.sign(
				{
					userId: refreshTokenData.user.id,
					role: refreshTokenData.user.role,
					version: refreshTokenData.user.authVersion,
					jti: uuidv4(),
				},
				env.ACCESS_TOKEN_SECRET,
				{
					expiresIn:
						env.ACCESS_TOKEN_EXPIRES_IN as jwt.SignOptions["expiresIn"],
				},
			);

			return ServiceResponse.success<{
				accessToken: string;
				refreshToken: string;
			}>(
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
			const decodedToken = jwt.decode(accessToken) as {
				exp?: number;
				jti?: string;
				userId?: string;
			};

			await this.userRepository.secureLogout(
				decodedToken.userId as string,
				refreshToken,
			);

			if (decodedToken?.exp && decodedToken.jti) {
				const currentTimeInSeconds = Math.floor(Date.now() / 1000);
				const _timeToLive = decodedToken.exp - currentTimeInSeconds;
				const _tokenId = decodedToken.jti;
			}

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

	async getUserById(
		userId: string,
	): Promise<ServiceResponse<UserResponse | null>> {
		try {
			const user = await this.userRepository.findById(userId);
			if (!user) {
				return ServiceResponse.failure(
					"Users Not Found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}
			return ServiceResponse.success<UserResponse>(
				"User found successfully",
				user,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error Finding Users", error);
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
			if (!users) {
				return ServiceResponse.failure(
					"Users Not Found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}
			return ServiceResponse.success<UserResponse[]>(
				"Users found successfully",
				users,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error Finding Users", error);
			return ServiceResponse.failure(
				"Error finding users",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async updateUser(
		userId: string,
		data: UpdateUser,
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
			const updatedUser = await this.userRepository.updateUser(userId, data);

			return ServiceResponse.success<UserResponse>(
				"User updated successfully",
				updatedUser,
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
			const user = await this.userRepository.findById(userId);
			if (!user) {
				return ServiceResponse.failure(
					"User not found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}
			const deletedUser = await this.userRepository.deleteUser(userId);

			return ServiceResponse.success<UserResponse>(
				"User deleted successfully",
				deletedUser,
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

	async forgotPassword(data: ForgotPassword): Promise<ServiceResponse<null>> {
		try {
			const user = await this.userRepository.findUserByEmail(data.email);
			if (!user) {
				return ServiceResponse.failure(
					"Email Does Not Exist",
					null,
					StatusCodes.NOT_FOUND,
				);
			}

			const resetToken = crypto.randomBytes(32).toString("hex");
			const resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000);
			await this.userRepository.createPasswordResetToken(
				user.id,
				resetToken,
				resetTokenExpiry,
			);

			await sendEmailService.sendResetPasswordEmail(data.email, resetToken);
			return ServiceResponse.success(
				"Password reset email sent successfully",
				null,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error sending password reset email:", error);
			return ServiceResponse.failure(
				"Error sending password reset email",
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
			const user = await this.userRepository.findUserByToken(token);
			if (!user) {
				return ServiceResponse.failure(
					"Invalid or expired token",
					null,
					StatusCodes.BAD_REQUEST,
				);
			}

			const hashedPassword = await bcrypt.hash(data.password, 10);
			await this.userRepository.updatePassword(user.id, hashedPassword);
			return ServiceResponse.success(
				"Password reset successfully",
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
}

export const userService = new UserService();
