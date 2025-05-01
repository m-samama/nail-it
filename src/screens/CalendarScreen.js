import React, {useContext, useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Alert} from 'react-native';
import {Calendar} from 'react-native-calendars';
import {UserContext} from '../context/UserContext';
import {updateUserProfile} from '../utils/firestore';
const CalendarScreen = () => {
  const {user} = useContext(UserContext); // ✅ Use context here
  const [selectedDate, setSelectedDate] = useState(null);
  const [reminderSet, setReminderSet] = useState(false);

  const isPersonal = user?.type === 'personal';
  const isProfessional = user?.type === 'professional';

  const handleDayPress = day => {
    setSelectedDate(day.dateString);
  };

  const handleSave = async () => {
    if (!selectedDate) {
      Alert.alert(
        'No Date Selected',
        'Please choose the date of your last nail appointment.',
      );
      return;
    }

    try {
      // ✅ Save the selected date to the user's Firestore document
      const result = await updateUserProfile(user.uid, {
        lastNailAppointment: selectedDate,
      });

      if (!result.success) {
        throw new Error(result.message);
      }

      Alert.alert('Saved', `You selected: ${selectedDate}`);

      if (isPersonal) {
        setReminderSet(true);
        setTimeout(() => {
          Alert.alert('Reminder', 'Time for your next nail appointment? 💅');
        }, 10000); // Simulated delay
      }
    } catch (err) {
      console.error('Error saving appointment date:', err);
      Alert.alert('Error', 'Failed to save appointment date.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {isPersonal
          ? 'When did you last get your nails done?'
          : 'Set your availability below'}
      </Text>

      <Calendar
        onDayPress={handleDayPress}
        markedDates={{
          [selectedDate]: {
            selected: true,
            marked: true,
            selectedColor: '#f48fb1',
          },
        }}
        theme={{
          todayTextColor: '#f06292',
          selectedDayBackgroundColor: '#f06292',
          arrowColor: '#f06292',
        }}
      />

      {isPersonal && (
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>
            {reminderSet ? 'Reminder Set!' : 'Save Appointment'}
          </Text>
        </TouchableOpacity>
      )}

      {/* Placeholder for future professional UI */}
      {isProfessional && (
        <View style={styles.proNotice}>
          <Text style={styles.proText}>Time slot editing coming soon 💼</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, padding: 20, backgroundColor: '#fff'},
  title: {fontSize: 20, fontWeight: '600', marginBottom: 20},
  saveButton: {
    backgroundColor: '#f06292',
    padding: 15,
    borderRadius: 10,
    marginTop: 30,
    alignItems: 'center',
  },
  saveButtonText: {color: '#fff', fontSize: 16, fontWeight: '600'},
  proNotice: {
    marginTop: 30,
    padding: 20,
    backgroundColor: '#e1f5fe',
    borderRadius: 10,
  },
  proText: {
    color: '#0277bd',
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default CalendarScreen;
