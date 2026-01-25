#!/bin/bash

# Convert images to base64 data URLs and create a TypeScript module

cat > src/assets/images.ts << 'EOF'
// Auto-generated base64 embedded images
export const mrDudeBanner = "data:image/jpeg;base64,$(base64 -w 0 src/assets/mr-dude-banner.jpg)"
export const explorer = "data:image/jpeg;base64,$(base64 -w 0 src/assets/explorer.jpg)"
export const rogue = "data:image/jpeg;base64,$(base64 -w 0 src/assets/rogue.jpg)"
export const golem = "data:image/jpeg;base64,$(base64 -w 0 src/assets/golem.jpg)"
export const phoenix = "data:image/jpeg;base64,$(base64 -w 0 src/assets/phoenix.jpg)"
EOF

echo "Images embedded successfully!"
