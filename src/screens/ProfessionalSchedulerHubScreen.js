import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {useSmartBack} from '../navigation/navigationHelpers';

const ProfessionalSchedulerHubScreen = ({navigation}) => {
  useSmartBack();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Schedule</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('ProfessionalScheduleSetup')}>
        <Text style={styles.buttonText}>Set Your Schedule </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('DailyScheduleEditor')}>
        <Text style={styles.buttonText}>Edit specific dates</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Appointments')}>
        <Text style={styles.buttonText}>Manage Appointments</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ProfessionalSchedulerHubScreen;

const styles = StyleSheet.create({
  container: {flex: 1, justifyContent: 'center', padding: 20},
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#f06292',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    alignItems: 'center',
  },
  buttonText: {color: '#fff', fontSize: 16, fontWeight: '600'},
});
