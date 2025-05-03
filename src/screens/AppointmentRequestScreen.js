import React, {useState, useContext} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import {Calendar} from 'react-native-calendars';
import {UserContext} from '../context/UserContext';
import firestore from '@react-native-firebase/firestore';
import {FlashList} from '@shopify/flash-list';

const generateTimeSlots = (interval = 30) => {
  const slots = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += interval) {
      const hour = h.toString().padStart(2, '0');
      const minute = m.toString().padStart(2, '0');
      slots.push(`${hour}:${minute}`);
    }
  }
  return slots;
};

const AppointmentRequestScreen = () => {
  const {user} = useContext(UserContext);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [openTime, setOpenTime] = useState(false);
  const timeSlots = generateTimeSlots();
  const slotItems = timeSlots.map(t => ({label: t, value: t}));

  const handleSendRequest = async () => {
    if (!selectedDate || !selectedTime) {
      Alert.alert('Missing Info', 'Please select a date and time.');
      return;
    }

    const appointmentData = {
      userId: user.uid,
      userName: user.name || '',
      userType: user.type || 'personal',
      date: selectedDate,
      time: selectedTime,
      status: 'pending',
      createdAt: firestore.FieldValue.serverTimestamp(),
    };

    try {
      await firestore().collection('appointmentRequests').add(appointmentData);
      Alert.alert(
        'Request Sent',
        `You requested ${selectedDate} at ${selectedTime}`,
      );
      setSelectedDate(null);
      setSelectedTime(null);
    } catch (error) {
      console.error('Error sending request:', error);
      Alert.alert('Error', 'Failed to send appointment request.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FlashList
        data={[1]}
        estimatedItemSize={600}
        renderItem={() => (
          <View style={styles.scrollContainer}>
            <Text style={styles.title}>Request an Appointment</Text>

            <Calendar
              onDayPress={day => setSelectedDate(day.dateString)}
              markedDates={{
                ...(selectedDate && {
                  [selectedDate]: {
                    selected: true,
                    marked: true,
                    selectedColor: '#f48fb1',
                  },
                }),
              }}
              theme={{
                todayTextColor: '#f06292',
                selectedDayBackgroundColor: '#f06292',
                arrowColor: '#f06292',
              }}
            />

            {selectedDate && (
              <Text style={styles.infoText}>Selected Date: {selectedDate}</Text>
            )}

            <View style={styles.dropdownWrapper}>
              <Text style={styles.label}>Select Time:</Text>
              <DropDownPicker
                open={openTime}
                setOpen={setOpenTime}
                value={selectedTime}
                setValue={setSelectedTime}
                items={slotItems}
                setItems={() => {}}
                style={styles.dropdown}
                dropDownContainerStyle={styles.dropdownBox}
                textStyle={styles.dropdownText}
                placeholder="Select Time"
                zIndex={2000}
                maxHeight={300}
              />
            </View>

            <TouchableOpacity style={styles.button} onPress={handleSendRequest}>
              <Text style={styles.buttonText}>Send Request</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
};

export default AppointmentRequestScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 80,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 10,
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#444',
  },
  dropdownWrapper: {
    marginBottom: 15,
    zIndex: 10,
  },
  dropdown: {
    borderRadius: 10,
    borderColor: '#f06292',
    backgroundColor: '#fff',
    height: 50,
  },
  dropdownBox: {
    borderColor: '#f06292',
    borderRadius: 10,
    backgroundColor: '#fff',
  },
  dropdownText: {
    fontSize: 16,
    color: '#333',
  },
  button: {
    backgroundColor: '#f06292',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  infoText: {
    fontSize: 14,
    fontWeight: '500',
    marginVertical: 10,
    textAlign: 'center',
    color: '#444',
  },
});
