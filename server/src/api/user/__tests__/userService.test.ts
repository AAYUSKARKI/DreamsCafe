import { StatusCodes } from "http-status-codes";
import { beforeEach, describe, expect, it, vi, type Mocked } from "vitest";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserService } from "../userService";
import { UserRepository } from "../userRepository";
import { sendEmailService } from "@/common/services/emailService";

// ─────────────────────────────────────────────────────────────────────────────
// MOCKS
// ─────────────────────────────────────────────────────────────────────────────

vi.mock("../userRepository");
vi.mock("@/common/services/emailService");
vi.mock("@/common/utils/logger", () => ({
    default: { error: vi.fn(), info: vi.fn(), warn: vi.fn() },
}));
vi.mock("bcrypt");
vi.mock("jsonwebtoken");
vi.mock("@/common/utils/envConfig", () => ({
    env: {
        ACCESS_TOKEN_SECRET: "at-secret",
        REFRESH_TOKEN_SECRET: "rt-secret",
        ACCESS_TOKEN_EXPIRES_IN: "15m",
        REFRESH_TOKEN_EXPIRES_IN: "7d",
    },
}));

describe("UserService", () => {
    let userServiceInstance: UserService;
    // Use Mocked<T> from vitest to resolve the namespace error
    let userRepositoryInstance: Mocked<UserRepository>;

    const mockUser = {
        id: "user-uuid",
        email: "test@example.com",
        password: "hashed-password",
        role: "USER",
        isActive: true,
        authVersion: 1,
    };

    beforeEach(() => {
        vi.clearAllMocks();
        // Instantiate and cast correctly
        userRepositoryInstance = new UserRepository() as Mocked<UserRepository>;
        userServiceInstance = new UserService(userRepositoryInstance);
    });

    // ─────────────────────────────────────────────────────────────────────────────
    // CREATE USER
    // ─────────────────────────────────────────────────────────────────────────────

    describe("createUser", () => {
        it("creates a user successfully when email is unique", async () => {
            const input = { email: "new@test.com", password: "password123", name: "Aayush" };
            userRepositoryInstance.findUserByEmail.mockResolvedValue(null);
            vi.mocked(bcrypt.hash).mockResolvedValue("hashed-pass" as never);
            userRepositoryInstance.createUser.mockResolvedValue({ ...mockUser, email: input.email } as any);

            const result = await userServiceInstance.createUser(input as any);

            expect(result.statusCode).toBe(StatusCodes.CREATED);
            expect(result.success).toBe(true);
            expect(userRepositoryInstance.createUser).toHaveBeenCalled();
        });

        it("returns CONFLICT if email already exists", async () => {
            userRepositoryInstance.findUserByEmail.mockResolvedValue(mockUser as any);
            const result = await userServiceInstance.createUser({ email: mockUser.email } as any);

            expect(result.statusCode).toBe(StatusCodes.CONFLICT);
            expect(result.message).toContain("already exists");
        });
    });

    // ─────────────────────────────────────────────────────────────────────────────
    // LOGIN & AUTH
    // ─────────────────────────────────────────────────────────────────────────────

    describe("loginUser", () => {
        it("returns tokens on valid credentials", async () => {
            userRepositoryInstance.findUserByEmail.mockResolvedValue(mockUser as any);
            vi.mocked(bcrypt.compare).mockResolvedValue(true as never);
            vi.mocked(jwt.sign).mockReturnValue("mock-token" as any);

            const result = await userServiceInstance.loginUser({ email: "test@test.com", password: "password" });

            expect(result.statusCode).toBe(StatusCodes.OK);
            expect(result.data).toHaveProperty("accessToken");
            expect(result.data).toHaveProperty("refreshToken");
        });

        it("prevents user enumeration via timing attack dummy hash when user not found", async () => {
            userRepositoryInstance.findUserByEmail.mockResolvedValue(null);
            
            await userServiceInstance.loginUser({ email: "ghost@test.com", password: "p" });

            expect(bcrypt.hash).toHaveBeenCalledWith("dummy-to-prevent-timing-attack", 12);
        });

        it("returns FORBIDDEN if user is deactivated", async () => {
            userRepositoryInstance.findUserByEmail.mockResolvedValue({ ...mockUser, isActive: false } as any);
            vi.mocked(bcrypt.compare).mockResolvedValue(true as never);

            const result = await userServiceInstance.loginUser({ email: "test@test.com", password: "password" });

            expect(result.statusCode).toBe(StatusCodes.FORBIDDEN);
        });
    });

    // ─────────────────────────────────────────────────────────────────────────────
    // SESSION REFRESH
    // ─────────────────────────────────────────────────────────────────────────────

    describe("refreshSession", () => {
        const mockTokenRecord = {
            id: "token-1",
            user: mockUser,
            expiresAt: new Date(Date.now() + 10000),
            ip: "1.1.1.1",
            userAgent: "Chrome",
        };

        it("rotates tokens successfully if IP and UA match", async () => {
            userRepositoryInstance.findValidRefreshToken.mockResolvedValue(mockTokenRecord as any);
            vi.mocked(jwt.sign).mockReturnValue("new-token" as any);

            const result = await userServiceInstance.refreshSession("old-rt", "1.1.1.1", "Chrome");

            expect(result.statusCode).toBe(StatusCodes.OK);
            expect(userRepositoryInstance.revokeSingleToken).toHaveBeenCalledWith("old-rt");
        });

        it("revokes all sessions if IP mismatch (Security Violation)", async () => {
            userRepositoryInstance.findValidRefreshToken.mockResolvedValue(mockTokenRecord as any);

            const result = await userServiceInstance.refreshSession("old-rt", "2.2.2.2", "Chrome");

            expect(result.statusCode).toBe(StatusCodes.FORBIDDEN);
            expect(userRepositoryInstance.revokeAllUserTokens).toHaveBeenCalledWith(mockUser.id);
        });
    });

    // ─────────────────────────────────────────────────────────────────────────────
    // PASSWORD MANAGEMENT
    // ─────────────────────────────────────────────────────────────────────────────

    describe("forgotPassword", () => {
        it("silently succeeds even if user doesn't exist (Security)", async () => {
            userRepositoryInstance.findUserByEmail.mockResolvedValue(null);

            const result = await userServiceInstance.forgotPassword({ email: "unknown@test.com" });

            expect(result.statusCode).toBe(StatusCodes.OK);
            expect(sendEmailService.sendResetPasswordEmail).not.toHaveBeenCalled();
        });

        it("generates token and sends email for valid active user", async () => {
            userRepositoryInstance.findUserByEmail.mockResolvedValue(mockUser as any);
            
            const result = await userServiceInstance.forgotPassword({ email: mockUser.email });

            expect(userRepositoryInstance.createPasswordResetToken).toHaveBeenCalled();
            expect(sendEmailService.sendResetPasswordEmail).toHaveBeenCalled();
            expect(result.statusCode).toBe(StatusCodes.OK);
        });
    });

    describe("resetPassword", () => {
        it("hashes new password and revokes all tokens", async () => {
            userRepositoryInstance.findUserByResetToken.mockResolvedValue(mockUser as any);
            vi.mocked(bcrypt.hash).mockResolvedValue("new-hash" as never);

            const result = await userServiceInstance.resetPassword("valid-token", { password: "new-password" });

            expect(userRepositoryInstance.updatePassword).toHaveBeenCalledWith(mockUser.id, "new-hash");
            expect(userRepositoryInstance.revokeAllUserTokens).toHaveBeenCalledWith(mockUser.id);
            expect(result.statusCode).toBe(StatusCodes.OK);
        });
    });

    describe("changePassword", () => {
        it("updates password and invalidates sessions on success", async () => {
            userRepositoryInstance.findByIdWithPassword.mockResolvedValue(mockUser as any);
            vi.mocked(bcrypt.compare).mockResolvedValue(true as never);
            vi.mocked(bcrypt.hash).mockResolvedValue("new-hash" as never);

            const result = await userServiceInstance.changePassword(mockUser.id, {
                currentPassword: "correct",
                newPassword: "new",
            });

            expect(userRepositoryInstance.updatePassword).toHaveBeenCalledWith(mockUser.id, "new-hash");
            expect(result.statusCode).toBe(StatusCodes.OK);
        });
    });

    describe("updateUser", () => {
        it("returns 404 if user does not exist", async () => {
            userRepositoryInstance.findById.mockResolvedValue(null);
            const result = await userServiceInstance.updateUser("any", {});
            expect(result.statusCode).toBe(StatusCodes.NOT_FOUND);
        });

        it("returns CONFLICT if updating to an email already taken", async () => {
            userRepositoryInstance.findById.mockResolvedValue(mockUser as any);
            userRepositoryInstance.findUserByEmail.mockResolvedValue({ id: "other", email: "taken@test.com" } as any);

            const result = await userServiceInstance.updateUser(mockUser.id, { email: "taken@test.com" });

            expect(result.statusCode).toBe(StatusCodes.CONFLICT);
        });
    });
});