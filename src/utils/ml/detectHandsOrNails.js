import {InferenceSession, Tensor} from 'onnxruntime-react-native';
import {Platform} from 'react-native';
import ImageResizer from 'react-native-image-resizer';
import RNFS from 'react-native-fs';
import {toByteArray} from 'base64-js';

let session = null;

const getModelPath = async () => {
  const filename = 'palm_detection_lite.onnx';

  if (Platform.OS === 'ios') {
    return `${RNFS.MainBundlePath}/${filename}`;
  } else {
    return filename; // Android: ONNX runtime reads directly from assets
  }
};

export const convertImageToTensor = async uri => {
  try {
    const resizedImage = await ImageResizer.createResizedImage(
      uri,
      224,
      224,
      'JPEG',
      100,
    );

    const base64 = await RNFS.readFile(resizedImage.uri, 'base64');
    const rawBytes = toByteArray(base64);

    const pixelArray = new Float32Array(3 * 224 * 224);

    for (let i = 0; i < 224 * 224; i++) {
      const r = rawBytes[i * 3] / 255;
      const g = rawBytes[i * 3 + 1] / 255;
      const b = rawBytes[i * 3 + 2] / 255;

      pixelArray[i] = r;
      pixelArray[i + 224 * 224] = g;
      pixelArray[i + 2 * 224 * 224] = b;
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
      session = await InferenceSession.create(modelPath);
    }

    const tensor = await convertImageToTensor(imageUri);
    const input = new Tensor('float32', tensor.data, [1, 3, 224, 224]);

    const output = await session.run({input});

    const detection = output.boxes || output.detection || output.output;

    if (!detection || detection.length === 0) return false;

    return detection.some(item => item.score > 0.5);
  } catch (err) {
    console.error('Hand detection failed:', err);
    return false;
  }
};
