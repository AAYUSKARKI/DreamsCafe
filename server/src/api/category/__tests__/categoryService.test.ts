import { StatusCodes } from "http-status-codes";
import { beforeEach, describe, expect, it, type Mock, vi } from "vitest";
import { CategoryRepository } from "../categoryRepository";
import { CategoryService } from "../categoryService";

// 1. Mock the Logger to keep test output clean
vi.mock("@/common/utils/logger", () => ({
	default: {
		error: vi.fn(),
		info: vi.fn(),
	},
}));

// 2. Auto-mock the Repository
vi.mock("../categoryRepository");

describe("CategoryService", () => {
	let categoryServiceInstance: CategoryService;
	let categoryRepositoryInstance: CategoryRepository;

	const mockCategory = {
		id: "cat-123",
		name: "Electronics",
		order: 1,
		isActive: true,
	};

	beforeEach(() => {
		vi.clearAllMocks();
		categoryRepositoryInstance = new CategoryRepository();
		categoryServiceInstance = new CategoryService(categoryRepositoryInstance);
	});

	describe("create", () => {
		it("should successfully create a category with auto-incremented order (Success)", async () => {
			(categoryRepositoryInstance.findByName as Mock).mockResolvedValue(null);
			(categoryRepositoryInstance.getMaxOrder as Mock).mockResolvedValue(5);
			(categoryRepositoryInstance.create as Mock).mockImplementation(
				async (data) => ({
					id: "new-id",
					...data,
					isActive: true,
				}),
			);

			const result = await categoryServiceInstance.create({
				name: "Books",
			} as any);

			expect(result.statusCode).toEqual(StatusCodes.CREATED);
			expect((result as any).data?.order).toBe(6); // 5 + 1
			expect((result as any).data?.name).toBe("Books");
		});

		it("should return CONFLICT if the category name already exists", async () => {
			(categoryRepositoryInstance.findByName as Mock).mockResolvedValue(
				mockCategory,
			);

			const result = await categoryServiceInstance.create({
				name: "Electronics",
			} as any);

			expect(result.statusCode).toEqual(StatusCodes.CONFLICT);
			expect(result.message).toContain("already exists");
		});

		it("should return INTERNAL_SERVER_ERROR if repository throws", async () => {
			(categoryRepositoryInstance.findByName as Mock).mockRejectedValue(
				new Error("Database Down"),
			);

			const result = await categoryServiceInstance.create({
				name: "Hardware",
			} as any);

			expect(result.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
		});
	});

	describe("update", () => {
		it("should return CONFLICT if updating to a name that another category uses", async () => {
			const existingCategory = { id: "1", name: "Food", order: 1 };
			const conflictingCategory = { id: "2", name: "Drinks", order: 2 };

			(categoryRepositoryInstance.findById as Mock).mockResolvedValue(
				existingCategory,
			);
			(categoryRepositoryInstance.findByName as Mock).mockResolvedValue(
				conflictingCategory,
			);

			const result = await categoryServiceInstance.update("1", {
				name: "Drinks",
			} as any);

			expect(result.statusCode).toEqual(StatusCodes.CONFLICT);
			expect(result.message).toContain("already in use");
		});

		it("should allow updating if the name is the same as the current category", async () => {
			(categoryRepositoryInstance.findById as Mock).mockResolvedValue(
				mockCategory,
			);
			(categoryRepositoryInstance.update as Mock).mockResolvedValue(
				mockCategory,
			);

			const result = await categoryServiceInstance.update("cat-123", {
				name: "Electronics",
			} as any);

			expect(result.statusCode).toEqual(StatusCodes.OK);
			expect(categoryRepositoryInstance.update).toHaveBeenCalled();
		});

		it("should return INTERNAL_SERVER_ERROR if update throws", async () => {
			(categoryRepositoryInstance.findById as Mock).mockRejectedValue(
				new Error("Fail"),
			);

			const result = await categoryServiceInstance.update("cat-123", {
				name: "Toys",
			} as any);

			expect(result.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
		});
	});

	describe("reorder", () => {
		it("should successfully reorder categories", async () => {
			const reorderData = [
				{ id: "1", order: 1 },
				{ id: "2", order: 2 },
			];

			// Assume DB finds both IDs
			(categoryRepositoryInstance.countByIds as Mock).mockResolvedValue(2);
			(categoryRepositoryInstance.reorder as Mock).mockResolvedValue(true);

			const result = await categoryServiceInstance.reorder(reorderData);

			expect(result.statusCode).toEqual(StatusCodes.OK);
			expect(categoryRepositoryInstance.reorder).toHaveBeenCalledWith(
				reorderData,
			);
		});

		it("should return NOT_FOUND if some IDs in the reorder list are invalid", async () => {
			const reorderData = [
				{ id: "1", order: 1 },
				{ id: "2", order: 2 },
			];

			// Mock finding only 1 out of the 2 requested IDs
			(categoryRepositoryInstance.countByIds as Mock).mockResolvedValue(1);

			const result = await categoryServiceInstance.reorder(reorderData);

			expect(result.statusCode).toEqual(StatusCodes.NOT_FOUND);
			expect(categoryRepositoryInstance.reorder).not.toHaveBeenCalled();
		});

		it("should return INTERNAL_SERVER_ERROR if repository throws during reorder", async () => {
			const reorderData = [{ id: "1", order: 1 }];

			(categoryRepositoryInstance.countByIds as Mock).mockRejectedValue(
				new Error("Database Connection Lost"),
			);

			const result = await categoryServiceInstance.reorder(reorderData);

			expect(result.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
		});
	});
});
