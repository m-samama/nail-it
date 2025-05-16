#!/bin/bash

VC_PODSPEC="./node_modules/react-native-vision-camera/VisionCamera.podspec"

if [ ! -f "$VC_PODSPEC" ]; then
  echo "❌ VisionCamera.podspec not found at $VC_PODSPEC"
  exit 1
fi

# Check if already patched
if grep -q "VCEnableFrameProcessors = false" "$VC_PODSPEC"; then
  echo "✅ VisionCamera.podspec already patched. Skipping."
  exit 0
fi

# Insert the override at the top
sed -i '' '1s;^;$VCEnableFrameProcessors = false\nENV["VISION_CAMERA_ENABLE_FRAME_PROCESSORS"] = "false"\n;' "$VC_PODSPEC"

echo "✅ Patched VisionCamera.podspec to disable Frame Processors."
