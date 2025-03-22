// import {Hands} from '@mediapipe/hands';
// import {drawConnectors, drawLandmarks} from '@mediapipe/drawing_utils';

// export async function setupHandTracking(videoElement, onResults) {
//   const hands = new Hands({
//     locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
//   });

//   hands.setOptions({
//     maxNumHands: 2,
//     modelComplexity: 1,
//     minDetectionConfidence: 0.5,
//     minTrackingConfidence: 0.5,
//   });

//   hands.onResults(onResults);

//   await hands.initialize();

//   return hands;
// }
