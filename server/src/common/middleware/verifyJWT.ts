import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";
import {
	handleServiceResponse,
	ServiceResponse,
} from "@/common/utils/serviceResponse";
import { env } from "../utils/envConfig";
import logger from "../utils/logger";

interface JWTPayload {
	userId: string;
	role: string;
	jti: string;
	version: number;
	iat?: number;
	exp?: number;
}

declare global {
	namespace Express {
		interface Request {
			user?: {
				id: string;
				role: string;
			};
		}
	}
}

export const verifyJWT = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const authHeader = req.headers.authorization;

		if (!authHeader?.startsWith("Bearer ")) {
			return handleServiceResponse(
				ServiceResponse.failure(
					"Access token is missing or invalid",
					null,
					StatusCodes.UNAUTHORIZED,
				),
				res,
			);
		}

		const accessToken = authHeader.split(" ")[1];
		const decoded = jwt.verify(
			accessToken,
			env.ACCESS_TOKEN_SECRET,
		) as JWTPayload;

		req.user = {
			id: decoded.userId,
			role: decoded.role,
		};

		next();
	} catch (error) {
		if (error instanceof Error) {
			if (error.name === "JsonWebTokenError") {
				return handleServiceResponse(
					ServiceResponse.failure(
						"Invalid token format",
						null,
						StatusCodes.UNAUTHORIZED,
					),
					res,
				);
			}

			if (error.name === "TokenExpiredError") {
				return handleServiceResponse(
					ServiceResponse.failure(
						"Token has expired",
						null,
						StatusCodes.UNAUTHORIZED,
					),
					res,
				);
			}
		}

		logger.error("JWT Verification Error:", error);
		return handleServiceResponse(
			ServiceResponse.failure(
				"Authentication failed",
				null,
				StatusCodes.UNAUTHORIZED,
			),
			res,
		);
	}
};
