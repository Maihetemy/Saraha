import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        include: ["tests/**/*.test.js"],
        setupFiles: ["tests/setup.js"],
        // run the test files one by one, each file starts its own test database
        fileParallelism: false,
        testTimeout: 20000,
        // the first run downloads MongoDB, so give it time
        hookTimeout: 120000,
    },
});
