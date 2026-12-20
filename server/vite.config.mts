import dotenv from "dotenv";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";
export default defineConfig({
	test: {
		coverage: {
			exclude: ["**/node_modules/**", "**/index.ts, ", "vite.config.mts"],
		},
		globals: true,
		restoreMocks: true,
		env: dotenv.config({ path: ".env" }).parsed,
		hookTimeout: 30000,
		testTimeout: 30000,
	},
	plugins: [tsconfigPaths()],
});
