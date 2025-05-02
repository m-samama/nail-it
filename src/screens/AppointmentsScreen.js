import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

const AppointmentsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Appointment Requests (Coming soon)</Text>
    </View>
  );
};

export default AppointmentsScreen;

const styles = StyleSheet.create({
  container: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  text: {fontSize: 18},
});
