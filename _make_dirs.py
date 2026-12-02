import os
base = "/c/Users/Kartikey/.hermes/workspace/projects/campus-missing"
dirs = [
    "src/app/(public)",
    "src/app/(student)", 
    "src/app/admin",
    "src/components/ui",
    "src/components/layout",
    "src/components/dashboard",
    "src/components/items",
    "src/components/forms",
    "src/components/claims",
    "src/components/recovery",
    "src/components/admin",
    "src/lib"
]
for d in dirs:
    os.makedirs(os.path.join(base, d), exist_ok=True)
print("done")
