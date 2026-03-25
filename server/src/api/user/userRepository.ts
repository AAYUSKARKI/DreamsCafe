import { prisma } from "@/common/lib/prisma";
import type { CreateUser, UpdateUser, User, UserResponse } from "./userModel";

// Reusable select projection — keeps it DRY and consistent
const USER_PUBLIC_SELECT = {
	id: true,
	name: true,
	email: true,
	role: true,
	isActive: true,
} as const;

export class UserRepository {
	// ─────────────────────────────────────────────
	// LOOKUPS
	// ─────────────────────────────────────────────

	/** Returns full user record including password — for auth use only */
	async findUserByEmail(email: string): Promise<User | null> {
		return prisma.user.findUnique({ where: { email } });
	}

	/** Returns safe public projection */
	async findById(id: string): Promise<UserResponse | null> {
		return prisma.user.findUnique({
			where: { id, deletedAt: null },
			select: USER_PUBLIC_SELECT,
		});
	}

	async getAllUsers(): Promise<UserResponse[]> {
		return prisma.user.findMany({
			where: { deletedAt: null },
			select: USER_PUBLIC_SELECT,
			orderBy: { createdAt: "desc" },
		});
	}

	// ─────────────────────────────────────────────
	// AUTH
	// ─────────────────────────────────────────────

	async createUser(
		data: CreateUser & { password: string },
	): Promise<UserResponse> {
		return prisma.user.create({
			data,
			select: USER_PUBLIC_SELECT,
		});
	}

	async createRefreshToken(
		userId: string,
		token: string,
		expiresAt: Date,
		ip?: string,
		userAgent?: string,
	): Promise<void> {
		await prisma.refreshToken.create({
			data: { token, userId, ip, userAgent, expiresAt },
		});
	}

	async findValidRefreshToken(token: string) {
		return prisma.refreshToken.findUnique({
			where: { token, revoked: false },
			include: {
				user: {
					select: {
						id: true,
						role: true,
						isActive: true,
						email: true,
						authVersion: true,
					},
				},
			},
		});
	}

	async revokeSingleToken(token: string): Promise<void> {
		await prisma.refreshToken.updateMany({
			where: { token, revoked: false },
			data: { revoked: true },
		});
	}

	async revokeAllUserTokens(userId: string): Promise<void> {
		await prisma.refreshToken.updateMany({
			where: { userId, revoked: false },
			data: { revoked: true },
		});
	}

	/**
	 * Atomic logout: revoke the specific refresh token + bump authVersion
	 * so all existing access tokens are immediately invalidated.
	 */
	async secureLogout(userId: string, refreshToken: string): Promise<void> {
		await prisma.$transaction([
			prisma.refreshToken.updateMany({
				where: { token: refreshToken, revoked: false },
				data: { revoked: true },
			}),
			prisma.user.update({
				where: { id: userId },
				data: { authVersion: { increment: 1 } },
			}),
		]);
	}

	// ─────────────────────────────────────────────
	// USER MUTATIONS
	// ─────────────────────────────────────────────

	async updateUser(userId: string, data: UpdateUser): Promise<UserResponse> {
		return prisma.user.update({
			where: { id: userId },
			data,
			select: USER_PUBLIC_SELECT,
		});
	}

	/** Soft delete — sets deletedAt and deactivates the account */
	async deleteUser(userId: string): Promise<UserResponse> {
		return prisma.user.update({
			where: { id: userId },
			data: { deletedAt: new Date(), isActive: false },
			select: USER_PUBLIC_SELECT,
		});
	}

	// ─────────────────────────────────────────────
	// PASSWORD
	// ─────────────────────────────────────────────

	async createPasswordResetToken(
		userId: string,
		token: string,
		expiresAt: Date,
	): Promise<void> {
		await prisma.user.update({
			where: { id: userId },
			data: {
				forgotPasswordToken: token,
				forgotPasswordTokenExpiresAt: expiresAt,
			},
		});
	}

	/**
	 * Find user by reset token only if it hasn't expired yet.
	 * Returns the full user (including password hash) so the service
	 * can verify & update — but NOT the public-safe projection.
	 */
	async findUserByResetToken(token: string): Promise<User | null> {
		return prisma.user.findFirst({
			where: {
				forgotPasswordToken: token,
				forgotPasswordTokenExpiresAt: { gt: new Date() },
				deletedAt: null,
			},
		});
	}

	/**
	 * Update hashed password and clear the reset token atomically.
	 * Also bumps authVersion to invalidate all existing sessions.
	 */
	async updatePassword(userId: string, hashedPassword: string): Promise<void> {
		await prisma.user.update({
			where: { id: userId },
			data: {
				password: hashedPassword,
				forgotPasswordToken: null,
				forgotPasswordTokenExpiresAt: null,
				authVersion: { increment: 1 },
			},
		});
	}

	/** Returns the full user record (with password) for change-password verification */
	async findByIdWithPassword(id: string): Promise<User | null> {
		return prisma.user.findUnique({
			where: { id, deletedAt: null },
		});
	}

	async incrementAuthVersion(userId: string): Promise<void> {
		await prisma.user.update({
			where: { id: userId },
			data: { authVersion: { increment: 1 } },
		});
	}
}
