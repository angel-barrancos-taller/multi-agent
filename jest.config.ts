import type { Config } from "jest";

const config: Config = {
  projects: [
    {
      displayName: "node",
      testEnvironment: "node",
      preset: "ts-jest",
      moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/$1",
      },
      testMatch: [
        "<rootDir>/lib/**/*.test.ts",
        "<rootDir>/app/api/**/*.test.ts",
      ],
    },
    {
      displayName: "jsdom",
      testEnvironment: "jsdom",
      transform: {
        "^.+\\.tsx?$": ["ts-jest", { tsconfig: { jsx: "react-jsx" } }],
      },
      moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/$1",
      },
      setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
      testMatch: ["<rootDir>/app/components/**/*.test.tsx"],
    },
  ],
};

export default config;
