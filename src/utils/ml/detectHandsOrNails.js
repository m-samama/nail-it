import {InferenceSession, Tensor} from 'onnxruntime-react-native';
import {Platform} from 'react-native';
import ImageResizer from 'react-native-image-resizer';
import {toByteArray} from 'base64-js';
import RNFS from 'react-native-fs';

let session = null;

const MODEL_FILENAME = 'nail_detector.onnx';
const IMAGE_SIZE = 640;

const getModelPath = async () => {
  const destPath = `${RNFS.DocumentDirectoryPath}/${MODEL_FILENAME}`;
  if (Platform.OS === 'ios') {
    return `${RNFS.MainBundlePath}/${MODEL_FILENAME}`;
  } else {
    const exists = await RNFS.exists(destPath);
    if (!exists) {
      console.log('📦 Copying ONNX model to filesystem...');
      await RNFS.copyFileAssets(MODEL_FILENAME, destPath);
    }
    return destPath;
  }
};

const convertImageToTensor = async uri => {
  try {
    const resizedImage = await ImageResizer.createResizedImage(
      uri,
      IMAGE_SIZE,
      IMAGE_SIZE,
      'JPEG',
      100,
    );

    const base64 = await RNFS.readFile(resizedImage.uri, 'base64');
    const rawBytes = toByteArray(base64);

    const pixelArray = new Float32Array(3 * IMAGE_SIZE * IMAGE_SIZE);
    for (let i = 0; i < IMAGE_SIZE * IMAGE_SIZE; i++) {
      pixelArray[i] = rawBytes[i * 3] / 255; // R
      pixelArray[i + IMAGE_SIZE * IMAGE_SIZE] = rawBytes[i * 3 + 1] / 255; // G
      pixelArray[i + 2 * IMAGE_SIZE * IMAGE_SIZE] = rawBytes[i * 3 + 2] / 255; // B
    }

    return {data: pixelArray};
  } catch (err) {
    console.error('❌ Error converting image:', err);
    throw err;
  }
};

export const detectHandsOrNails = async imageUri => {
  try {
    if (!session) {
      const modelPath = await getModelPath();
      console.log('🧠 Loading ONNX model from:', modelPath);
      session = await InferenceSession.create(modelPath);
      console.log('✅ Model loaded successfully');
    }

    const tensor = await convertImageToTensor(imageUri);
    const input = new Tensor('float32', tensor.data, [
      1,
      3,
      IMAGE_SIZE,
      IMAGE_SIZE,
    ]);
    const feeds = {[session.inputNames[0]]: input};
    const output = await session.run(feeds);

    const outputTensor = output.output0;
    const data = outputTensor.data;
    const [batch, channels, numDetections] = outputTensor.dims;

    const NUM_CLASSES = channels - 5;
    const threshold = 0.25;
    const HAND_CLASSES = [0, 1, 2];

    console.log('🧪 Post-processing detections...');

    for (let i = 0; i < numDetections; i++) {
      const objConf = data[4 * numDetections + i];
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

      console.log(
        `Detection ${i}: objConf=${objConf?.toFixed(
          2,
        )}, bestClassId=${bestClassId}, finalConf=${finalConf?.toFixed(2)}`,
      );

      if (finalConf > threshold && HAND_CLASSES.includes(bestClassId)) {
        console.log(
          `🖐️ Detected class=${bestClassId} with ${finalConf.toFixed(2)}`,
        );
        return true;
      }
    }

    console.warn('❌ No nails/hands/fingers detected.');
    return false;
  } catch (err) {
    console.error('Detection failed:', err);
    return false;
  }
};
