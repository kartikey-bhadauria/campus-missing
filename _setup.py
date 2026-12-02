import os, json, subprocess
base = r"C:\Users\Kartikey\.hermes\workspace\projects\campus-missing"

# Update package.json with test/typecheck scripts
pkg_path = os.path.join(base, "package.json")
with open(pkg_path, "r") as f:
    pkg = json.load(f)

pkg.setdefault("scripts", {})["test"] = "vitest run"
pkg.setdefault("scripts", {})["typecheck"] = "tsc --noEmit"
pkg.setdefault("scripts", {})["db:push"] = "prisma generate"
pkg.setdefault("scripts", {})["seed:admin"] = "node scripts/seed-admin.js"
pkg.setdefault("scripts", {})["db:setup"] = "node scripts/setup-db.js"

with open(pkg_path, "w") as f:
    json.dump(pkg, f, indent=2)

print("package.json updated")

# Create vitest config
vitest_config = r"""import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
"""

with open(os.path.join(base, "vitest.config.ts"), "w") as f:
    f.write(vitest_config)

print("vitest.config.ts created")

# Create tsconfig.json with path mappings
tsconfig_path = os.path.join(base, "tsconfig.json")
with open(tsconfig_path, "r") as f:
    tsconfig = json.load(f)

tsconfig["compilerOptions"]["baseUrl"] = "."
tsconfig["compilerOptions"]["paths"] = {"@/*": ["src/*"]}

with open(tsconfig_path, "w") as f:
    json.dump(tsconfig, f, indent=2)

print("tsconfig.json updated with @/ paths")

# Create eslint config
eslint_config = r"""import tairlwindcss from '@tailwindcss/vite'

/** @type {import('eslint').Linter} */
const linter = {
  rules: {
    'no-console': 'warn',
    'no-unused-vars': 'warn',
    'react/jsx-no-useless-fragment': 'error',
    'react/jsx-props-no-duplicates': 'error',
    'import/order': ['error', { pathGroups: [{ pattern: '@/*', type: 'path', path: '@/*' }] }],
  },
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    parser: '@typescript-eslint/parser',
    parserOptions: {
      project: './tsconfig.json',
    },
  },
}

export default linter
"""

with open(os.path.join(base, "eslint.config.mjs"), "w") as f:
    f.write(eslint_config)

print("eslint.config.mjs updated")

# Create .env.example
env_example = """# Database
DATABASE_URL=mongodb+srv://username:password@cluster0.mongodb.net/campus_missing

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Authentication
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret

# Environment
NODE_ENV=development
"""

with open(os.path.join(base, ".env.example"), "w") as f:
    f.write(env_example)

print(".env.example created")

# Create .gitignore entries for Next.js
gitignore_path = os.path.join(base, ".gitignore")
with open(gitignore_path, "r") as f:
    gitignore = f.read()

new_entries = "\n.next/\nnode_modules/\n*.env.local\n.DS_Store\n/.vercel\n/turbopack*\n"

if new_entries not in gitignore:
    with open(gitignore_path, "w") as f:
        f.write(gitignore + new_entries)
    print(".gitignore updated")

print("Initial setup complete!")
