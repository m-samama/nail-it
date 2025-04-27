import {InferenceSession, Tensor} from 'onnxruntime-react-native';
import {Platform} from 'react-native';
import ImageResizer from 'react-native-image-resizer';
import RNFS from 'react-native-fs';
import {toByteArray} from 'base64-js';

let session = null;

const getModelPath = async () => {
  const filename = 'yolov8n.onnx';
  const destPath = `${RNFS.DocumentDirectoryPath}/${filename}`;

  if (Platform.OS === 'ios') {
    return `${RNFS.MainBundlePath}/${filename}`;
  } else {
    const exists = await RNFS.exists(destPath);
    if (!exists) {
      console.log('📦 Copying ONNX model to filesystem...');
      await RNFS.copyFileAssets(filename, destPath);
    }
    return destPath;
  }
};

export const convertImageToTensor = async uri => {
  try {
    const resizedImage = await ImageResizer.createResizedImage(
      uri,
      640,
      640,
      'JPEG',
      100,
    );

    const base64 = await RNFS.readFile(resizedImage.uri, 'base64');
    const rawBytes = toByteArray(base64);

    const pixelArray = new Float32Array(3 * 640 * 640);

    for (let i = 0; i < 640 * 640; i++) {
      const r = rawBytes[i * 3] / 255;
      const g = rawBytes[i * 3 + 1] / 255;
      const b = rawBytes[i * 3 + 2] / 255;

      pixelArray[i] = r; // Red
      pixelArray[i + 640 * 640] = g; // Green
      pixelArray[i + 2 * 640 * 640] = b; // Blue
    }

    return {data: pixelArray};
  } catch (err) {
    console.error('Error in convertImageToTensor:', err);
    throw err;
  }
};

export const detectHandsOrNails = async imageUri => {
  try {
    if (!session) {
      const modelPath = await getModelPath();
      console.log('🧠 Loading YOLOv8n model:', modelPath);
      session = await InferenceSession.create(modelPath);
      console.log('✅ Model loaded');
    }

    const tensor = await convertImageToTensor(imageUri);
    const input = new Tensor('float32', tensor.data, [1, 3, 640, 640]);
    const feeds = {[session.inputNames[0]]: input};
    const output = await session.run(feeds);

    const outputTensor = output.output0;
    const data = outputTensor.data;
    const [batch, channels, numDetections] = outputTensor.dims;

    const NUM_CLASSES = channels - 5;
    const threshold = 0.5;
    const HAND_CLASS_ID = 0; // usually first class

    console.log('🧪 Post-processing output...');

    for (let i = 0; i < numDetections; i++) {
      const objConf = data[4 * numDetections + i]; // objectness confidence

      let bestClassScore = -Infinity;
      let bestClassId = -1;

      for (let classId = 0; classId < NUM_CLASSES; classId++) {
        const classScore = data[(5 + classId) * numDetections + i];
        if (classScore > bestClassScore) {
          bestClassScore = classScore;
          bestClassId = classId;
        }
      }

      const finalConf = objConf * bestClassScore;

      if (finalConf > threshold && bestClassId === HAND_CLASS_ID) {
        console.log(
          `🖐️ Hand detected with confidence ${finalConf.toFixed(
            2,
          )} at index ${i}`,
        );
        return true;
      }
    }

    console.warn('❌ No hands detected.');
    return false;
  } catch (err) {
    console.error('Detection failed:', err);
    return false;
  }
};
