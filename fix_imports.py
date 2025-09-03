import os
import re
import glob

# Path to the UI components directory
ui_dir = r"C:\Users\scs\Desktop\AI-Enhanced Security Management System\src\components\ui"

# Pattern to match imports with version numbers
pattern = re.compile(r'@(\d+\.\d+\.\d+)')

# Get all .tsx files in the UI directory
tsx_files = glob.glob(os.path.join(ui_dir, "*.tsx"))

for file_path in tsx_files:
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Replace version numbers in imports
    new_content = pattern.sub('', content)
    
    # Only write if changes were made
    if content != new_content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Fixed: {os.path.basename(file_path)}")

# Also fix files in components directory
components_dir = r"C:\Users\scs\Desktop\AI-Enhanced Security Management System\src\components"
component_files = [
    os.path.join(components_dir, "RealTimeAlerts.tsx"),
    os.path.join(components_dir, "WebRTCDemo.tsx")
]

for file_path in component_files:
    if os.path.exists(file_path):
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Replace version numbers in imports
        new_content = pattern.sub('', content)
        
        # Only write if changes were made
        if content != new_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Fixed: {os.path.basename(file_path)}")

print("Import fixes completed!")
