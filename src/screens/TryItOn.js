import React, {useState, useEffect, useRef} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Image} from 'react-native';
import {Camera, useCameraDevices} from 'react-native-vision-camera';
import {Hands} from '@mediapipe/hands';
import {drawHandLandmarks} from '../utils/handTracking';

const TryItOnScreen = ({route}) => {
  const {designImage} = route.params || {}; // ✅ Get the nail design image
  const [hasPermission, setHasPermission] = useState(false);
  const devices = useCameraDevices();
  const cameraRef = useRef(null);
  const camera = devices.back || devices[0];

  // ✅ Request Camera Permissions
  useEffect(() => {
    const requestPermissions = async () => {
      let status = await Camera.getCameraPermissionStatus();

      if (status !== 'authorized') {
        const newStatus = await Camera.requestCameraPermission();
        setHasPermission(newStatus === 'authorized');
      } else {
        setHasPermission(true);
      }
    };
    3;
    requestPermissions();
  }, []);

  // ✅ Initialize Hand Tracking
  useEffect(() => {
    const hands = new Hands({
      locateFile: file =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7,
    });

    hands.onResults(results => {
      if (results.multiHandLandmarks) {
        drawHandLandmarks(results.multiHandLandmarks, designImage);
      }
    });

    return () => hands.close();
  }, [designImage]);

  if (!hasPermission) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Camera permission required</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={async () => {
            const newStatus = await Camera.requestCameraPermission();
            setHasPermission(newStatus === 'authorized');
          }}>
          <Text style={styles.buttonText}>Grant Camera Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!camera) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No camera found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={camera}
        isActive={true}
      />
      <Text style={styles.overlayText}>Nail It - Try On</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  errorText: {fontSize: 18, color: 'red', marginBottom: 10},
  overlayText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    position: 'absolute',
    top: 40,
  },
  button: {
    backgroundColor: '#C85D7C',
    padding: 10,
    borderRadius: 5,
    marginTop: 20,
  },
  buttonText: {color: 'white', fontWeight: 'bold'},
});

export default TryItOnScreen;
