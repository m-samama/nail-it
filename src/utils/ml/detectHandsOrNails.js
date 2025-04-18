import {InferenceSession, Tensor} from 'onnxruntime-react-native';
import {Platform} from 'react-native';
import ImageResizer from 'react-native-image-resizer';
import RNFS from 'react-native-fs';
import {toByteArray} from 'base64-js';

let session = null;

const getModelPath = async () => {
  const filename = 'nail_detector.onnx';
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

      pixelArray[i] = r;
      pixelArray[i + 640 * 640] = g;
      pixelArray[i + 2 * 640 * 640] = b;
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
      console.log('🧠 Trying to load ONNX model from path:', modelPath);
      session = await InferenceSession.create(modelPath);
      console.log('✅ ONNX model loaded successfully');
    }

    const tensor = await convertImageToTensor(imageUri);
    const input = new Tensor('float32', tensor.data, [1, 3, 640, 640]);
    const feeds = {[session.inputNames[0]]: input};
    const output = await session.run(feeds);

    const outputTensor = output.output0;
    const data = outputTensor.data;
    const [batch, channels, numDetections] = outputTensor.dims;

    const NUM_CLASSES = channels - 5;
    const NAIL_CLASS_ID = 0;
    const threshold = 0.5;

    let detected = false;
    let topConfidence = 0;

    for (let i = 0; i < numDetections; i++) {
      const objConf = data[4 * numDetections + i];
      const classConf = data[(5 + NAIL_CLASS_ID) * numDetections + i];
      const finalConf = objConf * classConf;

      if (finalConf > topConfidence) {
        topConfidence = finalConf;
      }

      if (finalConf > threshold) {
        console.log(
          `💅 Nail detected! Confidence: ${finalConf.toFixed(2)} at index ${i}`,
        );
        detected = true;
        break;
      }
    }

    console.log(`🔍 Highest confidence seen: ${topConfidence.toFixed(3)}`);
    if (!detected) console.warn('❌ No nails detected.');

    return detected;
  } catch (err) {
    console.error('💥 Hand detection failed:', err);
    return false;
  }
};
