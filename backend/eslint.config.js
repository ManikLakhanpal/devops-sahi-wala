const eslint = require("@eslint/js");
const globals = require("globals");

module.exports = [
  { ignores: ["node_modules/", "test-data/"] },
  eslint.configs.recommended,
  {
    files: ["**/*.js"],
    languageOptions: {
      globals: { ...globals.node },
      ecmaVersion: 2022,
      sourceType: "commonjs",
    },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
    },
  },
];
