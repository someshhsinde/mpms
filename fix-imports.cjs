const fs = require('fs');
const path = require('path');

// Path to the UI components directory
const uiDir = path.join(__dirname, 'src', 'components', 'ui');
const componentsDir = path.join(__dirname, 'src', 'components');

// Function to fix imports in a file
function fixImports(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    // Replace version numbers in imports (e.g., @1.1.6 becomes empty string)
    const newContent = content.replace(/@\d+\.\d+\.\d+/g, '');
    
    if (content !== newContent) {
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`Fixed: ${path.basename(filePath)}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`Error processing ${filePath}:`, error.message);
    return false;
  }
}

// Fix all .tsx files in the UI directory
let filesFixed = 0;
if (fs.existsSync(uiDir)) {
  const files = fs.readdirSync(uiDir);
  files.forEach(file => {
    if (file.endsWith('.tsx')) {
      if (fixImports(path.join(uiDir, file))) {
        filesFixed++;
      }
    }
  });
}

// Fix specific component files
const componentFiles = ['RealTimeAlerts.tsx', 'WebRTCDemo.tsx'];
componentFiles.forEach(file => {
  const filePath = path.join(componentsDir, file);
  if (fs.existsSync(filePath)) {
    if (fixImports(filePath)) {
      filesFixed++;
    }
  }
});

console.log(`\nImport fixes completed! Fixed ${filesFixed} files.`);
