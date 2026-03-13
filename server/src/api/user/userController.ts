import type { Request, RequestHandler, Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { AuthenticatedRequest } from "@/common/types/authRequest";
import {
	handleServiceResponse,
	ServiceResponse,
} from "@/common/utils/serviceResponse";
import {
	ChangePasswordSchema,
	CreateUserSchema,
	ForgotPasswordSchema,
	type LoginResponse,
	LoginUserSchema,
	RefreshTokenSchema,
	ResetPasswordSchema,
	UpdateUserSchema,
	type UserResponse,
} from "./userModel";
import { userService } from "./userService";

class UserController {
	// ─────────────────────────────────────────────
	// AUTH
	// ─────────────────────────────────────────────

	public createUser: RequestHandler = async (req: Request, res: Response) => {
		const data = CreateUserSchema.parse(req.body);
		const serviceResponse: ServiceResponse<UserResponse | null> =
			await userService.createUser(data);
		return handleServiceResponse(serviceResponse, res);
	};

	public loginUser: RequestHandler = async (req: Request, res: Response) => {
		const data = LoginUserSchema.parse(req.body);
		const ip = req.ip;
		const userAgent = req.headers["user-agent"];
		const serviceResponse: ServiceResponse<LoginResponse | null> =
			await userService.loginUser(data, ip, userAgent);
		return handleServiceResponse(serviceResponse, res);
	};

	public refreshSession: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const { refreshToken } = RefreshTokenSchema.parse(req.body);
		const ip = req.ip;
		const userAgent = req.headers["user-agent"];
		const serviceResponse = await userService.refreshSession(
			refreshToken,
			ip,
			userAgent,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	public logoutUser: RequestHandler = async (req: Request, res: Response) => {
		const { refreshToken } = RefreshTokenSchema.parse(req.body);
		const accessToken = req.headers.authorization
			?.replace("Bearer ", "")
			.trim();

		if (!accessToken) {
			return handleServiceResponse(
				ServiceResponse.failure(
					"Access token is required",
					null,
					StatusCodes.UNAUTHORIZED,
				),
				res,
			);
		}

		const serviceResponse = await userService.logoutUser(
			refreshToken,
			accessToken,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	// ─────────────────────────────────────────────
	// READ
	// ─────────────────────────────────────────────

	/** Returns the authenticated user from the JWT payload — no extra DB call */
	public getMe: RequestHandler = async (req: Request, res: Response) => {
		const { user } = req as AuthenticatedRequest;
		if (!user) {
			return handleServiceResponse(
				ServiceResponse.failure("Unauthorized", null, StatusCodes.UNAUTHORIZED),
				res,
			);
		}
		// Re-fetch to get fresh data (role/isActive might have changed since token issue)
		const serviceResponse: ServiceResponse<UserResponse | null> =
			await userService.getUserById(user.id);
		return handleServiceResponse(serviceResponse, res);
	};

	public getUserById: RequestHandler = async (req: Request, res: Response) => {
		const serviceResponse: ServiceResponse<UserResponse | null> =
			await userService.getUserById(req.params.id as string);
		return handleServiceResponse(serviceResponse, res);
	};

	public getAllUsers: RequestHandler = async (_req: Request, res: Response) => {
		const serviceResponse: ServiceResponse<UserResponse[] | null> =
			await userService.getAllUsers();
		return handleServiceResponse(serviceResponse, res);
	};

	// ─────────────────────────────────────────────
	// MUTATIONS
	// ─────────────────────────────────────────────

	public updateUser: RequestHandler = async (req: Request, res: Response) => {
		const data = UpdateUserSchema.parse(req.body);
		const serviceResponse: ServiceResponse<UserResponse | null> =
			await userService.updateUser(req.params.id as string, data);
		return handleServiceResponse(serviceResponse, res);
	};

	public deleteUser: RequestHandler = async (req: Request, res: Response) => {
		const serviceResponse: ServiceResponse<UserResponse | null> =
			await userService.deleteUser(req.params.id as string);
		return handleServiceResponse(serviceResponse, res);
	};

	// ─────────────────────────────────────────────
	// PASSWORD
	// ─────────────────────────────────────────────

	public forgotPassword: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const data = ForgotPasswordSchema.parse(req.body);
		const serviceResponse: ServiceResponse<null> =
			await userService.forgotPassword(data);
		return handleServiceResponse(serviceResponse, res);
	};

	public resetPassword: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const data = ResetPasswordSchema.parse(req.body);
		const serviceResponse: ServiceResponse<null> =
			await userService.resetPassword(req.params.token as string, data);
		return handleServiceResponse(serviceResponse, res);
	};

	public changePassword: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const { user } = req as AuthenticatedRequest;
		if (!user) {
			return handleServiceResponse(
				ServiceResponse.failure("Unauthorized", null, StatusCodes.UNAUTHORIZED),
				res,
			);
		}
		const data = ChangePasswordSchema.parse(req.body);
		const serviceResponse: ServiceResponse<null> =
			await userService.changePassword(user.id, data);
		return handleServiceResponse(serviceResponse, res);
	};
}

export const userController = new UserController();
