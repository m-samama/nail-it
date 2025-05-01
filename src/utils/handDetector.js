import {Hands} from '@mediapipe/hands';

let handsInstance = null;

export async function setupHands() {
  if (handsInstance) return handsInstance;

  handsInstance = new Hands({
    locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
  });

  handsInstance.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.7,
  });

  await handsInstance.initialize(); // Ensures models load

  return handsInstance;
}
