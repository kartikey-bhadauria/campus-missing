import os
base = r"C:\Users\Kartikey\.hermes\workspace\projects\campus-missing"
dirs = [
    r"src\app\(public)",
    r"src\app\(student)", 
    r"src\app\admin",
    r"src\components\ui",
    r"src\components\layout",
    r"src\components\dashboard",
    r"src\components\items",
    r"src\components\forms",
    r"src\components\claims",
    r"src\components\recovery",
    r"src\components\admin",
    r"src\lib"
]
for d in dirs:
    p = os.path.join(base, d)
    os.makedirs(p, exist_ok=True)
print("done")
