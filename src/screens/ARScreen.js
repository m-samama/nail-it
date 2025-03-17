import React, {useEffect, useRef} from 'react';
import {View, StyleSheet} from 'react-native';
import {EngineView, useEngine} from '@babylonjs/react-native';
import {
  Scene,
  ArcRotateCamera,
  HemisphericLight,
  MeshBuilder,
  Vector3,
} from '@babylonjs/core';

export default function ARScreen() {
  const engine = useEngine();
  const sceneRef = useRef(null);

  useEffect(() => {
    if (!engine) return;

    // Create Babylon.js scene
    const scene = new Scene(engine);
    sceneRef.current = scene;

    // Add a camera
    const camera = new ArcRotateCamera(
      'camera',
      Math.PI / 2,
      Math.PI / 2,
      2,
      Vector3.Zero(),
      scene,
    );
    camera.attachControl(true);

    // Add lighting
    new HemisphericLight('light', new Vector3(0, 1, 0), scene);

    // Add test object (replace with nails later)
    const sphere = MeshBuilder.CreateSphere('nail', {diameter: 0.05}, scene);
    sphere.position = new Vector3(0, 0, 0);
  }, [engine]);

  return (
    <View style={styles.container}>
      <EngineView style={styles.engineView} cameraBehavior="follow" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: 'black'},
  engineView: {flex: 1},
});
