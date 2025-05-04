import React, {useState, useContext, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import {Calendar} from 'react-native-calendars';
import {UserContext} from '../context/UserContext';
import firestore from '@react-native-firebase/firestore';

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

const AppointmentRequestScreen = ({route}) => {
  const {user} = useContext(UserContext);
  const proId = route?.params?.proId;
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [openTime, setOpenTime] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [isReadyToPick, setIsReadyToPick] = useState(false);
  const [timeDropdownItems, setTimeDropdownItems] = useState([]);
  const timeSlots = generateTimeSlots();

  useEffect(() => {
    const fetchProSchedule = async () => {
      setIsReadyToPick(false);
      setSelectedTime(null);
      if (!selectedDate || !proId) return;
      const doc = await firestore().collection('users').doc(proId).get();
      const data = doc.data();

      console.log('Fetched Pro Data:', data);

      const day = new Date(selectedDate)
        .toLocaleDateString('en-US', {
          weekday: 'long',
        })
        .toLowerCase();

      const dailySchedule = data?.schedule?.[day];
      const overrides = data?.scheduleOverrides?.[selectedDate];

      let start = null;
      let end = null;

      if (overrides?.dayOff) {
        setAvailableSlots([]);
        setTimeDropdownItems([]);
        return;
      }

      if (overrides?.start && overrides?.end) {
        start = overrides.start;
        end = overrides.end;
      } else if (dailySchedule?.start && dailySchedule?.end) {
        start = dailySchedule.start;
        end = dailySchedule.end;
      }

      if (!start || !end) {
        setAvailableSlots([]);
        setTimeDropdownItems([]);
        return;
      }

      const startIndex = timeSlots.indexOf(start);
      const endIndex = timeSlots.indexOf(end);
      const filtered = timeSlots.slice(startIndex, endIndex);
      setAvailableSlots(filtered);
      setTimeDropdownItems(filtered.map(t => ({label: t, value: t})));
      setIsReadyToPick(true);
    };

    fetchProSchedule();
  }, [selectedDate, proId]);

  const handleSendRequest = async () => {
    if (!selectedDate || !selectedTime) {
      Alert.alert('Missing Info', 'Please select a date and time.');
      return;
    }

    const appointmentData = {
      userId: user.uid,
      userName: user.name || '',
      userType: user.type || 'personal',
      proId: proId,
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
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled">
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
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => {
              if (isReadyToPick) setOpenTime(true);
              else
                Alert.alert(
                  'Pick a date first',
                  'Please select a date before choosing a time.',
                );
            }}>
            <DropDownPicker
              open={openTime}
              setOpen={setOpenTime}
              value={selectedTime}
              setValue={setSelectedTime}
              items={timeDropdownItems}
              setItems={setTimeDropdownItems}
              style={styles.dropdown}
              dropDownContainerStyle={styles.dropdownBox}
              textStyle={styles.dropdownText}
              placeholder="Select Time"
              zIndex={2000}
              maxHeight={300}
              listMode="MODAL"
              modalProps={{animationType: 'slide'}}
              modalContentContainerStyle={{
                backgroundColor: '#fff',
                padding: 20,
              }}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSendRequest}>
          <Text style={styles.buttonText}>Send Request</Text>
        </TouchableOpacity>
      </ScrollView>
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
    zIndex: 1000,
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
