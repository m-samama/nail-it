// import React, {useEffect, useRef} from 'react';
// import {View, Text, StyleSheet} from 'react-native';
// import {EngineView, useEngine} from '@babylonjs/react-native';
// import {
//   Scene,
//   ArcRotateCamera,
//   HemisphericLight,
//   MeshBuilder,
//   Vector3,
// } from '@babylonjs/core';

// export default function ARScreen() {
//   const engine = useEngine();
//   const sceneRef = useRef(null);

//   useEffect(() => {
//     console.log('🔍 Babylon Engine Check:', engine);

//     if (!engine) {
//       console.error('🚨 Babylon Engine is NOT initialized! Trying again...');
//       return;
//     }

//     console.log('✅ Babylon Engine Initialized!');
//     const scene = new Scene(engine);
//     sceneRef.current = scene;

//     const camera = new ArcRotateCamera(
//       'camera',
//       Math.PI / 2,
//       Math.PI / 2,
//       2,
//       Vector3.Zero(),
//       scene,
//     );
//     camera.attachControl(true);

//     new HemisphericLight('light', new Vector3(0, 1, 0), scene);

//     const sphere = MeshBuilder.CreateSphere('nail', {diameter: 0.05}, scene);
//     sphere.position = new Vector3(0, 0, 0);
//   }, [engine]);

//   return (
//     <View style={styles.container}>
//       {engine ? (
//         <EngineView style={styles.engineView} cameraBehavior="follow" />
//       ) : (
//         <Text style={styles.errorText}>
//           🚨 Error: Babylon.js Engine Not Initialized
//         </Text>
//       )}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: 'black',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   engineView: {flex: 1},
//   errorText: {color: 'red', fontSize: 18},
// });
