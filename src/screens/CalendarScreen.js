import Header from '../components/Header';
import React, {useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Alert} from 'react-native';
import {Calendar} from 'react-native-calendars';
import {useSmartBack} from '../navigation/navigationHelpers';

const CalendarScreen = ({route}) => {
  useSmartBack();
  const [selectedDate, setSelectedDate] = useState(null);

  const handleDayPress = day => {
    setSelectedDate(day.dateString);
  };

  const handleSave = () => {
    if (!selectedDate) {
      Alert.alert(
        'No Date Selected',
        'Please choose the date of your last nail appointment.',
      );
      return;
    }
    // You'd save to Firestore or local state here
    Alert.alert('Saved', `You selected: ${selectedDate}`);
  };

  return (
    <>
      <Header previousScreen={route?.params?.previousScreen} />
      <View style={styles.container}>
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
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Appointment</Text>
        </TouchableOpacity>
      </View>
    </>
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
});

export default CalendarScreen;
