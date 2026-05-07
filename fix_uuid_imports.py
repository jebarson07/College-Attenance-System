import os
import re

directory = "backend/src/main/java/com/attendance"

for root, _, files in os.walk(directory):
    for file in files:
        if file.endswith(".java"):
            filepath = os.path.join(root, file)
            with open(filepath, "r") as f:
                content = f.read()

            original = content
            # Add import java.util.UUID; if not present and UUID is used
            if "UUID" in content and "import java.util.UUID;" not in content:
                content = re.sub(r'(package com.attendance.*?;)', r'\1\n\nimport java.util.UUID;', content)

            if original != content:
                with open(filepath, "w") as f:
                    f.write(content)
