// import {useEffect, useRef, useState} from 'react';
// import {View, StyleSheet, Alert} from 'react-native';
// import {Camera, useCameraDevices} from 'react-native-vision-camera';
// import {setupHandTracking} from '../utils/handTracking';

// export default function CameraScreen({onHandUpdate}) {
//   const devices = useCameraDevices();
//   const device = devices.back;
//   const cameraRef = useRef(null);
//   const [hands, setHands] = useState(null);

//   useEffect(() => {
//     async function getPermissions() {
//       const status = await Camera.requestCameraPermission();
//       if (status !== 'authorized') {
//         Alert.alert(
//           'Permission denied',
//           'Camera access is required for AR features.',
//         );
//       }
//     }
//     getPermissions();
//   }, []);

//   useEffect(() => {
//     if (device) {
//       setupHandTracking(cameraRef.current, results => {
//         if (results.multiHandLandmarks) {
//           console.log(
//             '👋 Hand landmarks detected:',
//             results.multiHandLandmarks,
//           );
//           onHandUpdate(results.multiHandLandmarks);
//         }
//       }).then(setHands);
//     }
//   }, [device]);

//   if (!device) return null;

//   return (
//     <View style={styles.container}>
//       <Camera
//         ref={cameraRef}
//         style={StyleSheet.absoluteFill}
//         device={device}
//         isActive={true}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {flex: 1, justifyContent: 'center', alignItems: 'center'},
// });
