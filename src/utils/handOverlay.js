// import {Canvas} from '@react-three/fiber/native';
// import {DeviceEventEmitter} from 'react-native';
// console.log(DeviceEventEmitter); // Debugging check
// console.log('Canvas Component:', Canvas);

// export default function HandOverlay({handLandmarks}) {
//   return (
//     <Canvas>
//       <ambientLight />
//       {handLandmarks.map((hand, handIndex) =>
//         hand.map((finger, index) => (
//           <mesh
//             key={`${handIndex}-${index}`}
//             position={[finger.x, finger.y, finger.z]}>
//             <sphereGeometry args={[0.01, 16, 16]} />
//             <meshStandardMaterial color="red" />
//           </mesh>
//         )),
//       )}
//     </Canvas>
//   );
// }
