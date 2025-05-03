import React, {useContext, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import {Calendar} from 'react-native-calendars';
import {UserContext} from '../context/UserContext';
import {updateUserProfile} from '../utils/firestore';
import Header from '../components/Header';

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

const DailyScheduleEditorScreen = ({route}) => {
  const {user} = useContext(UserContext);
  const [selectedDate, setSelectedDate] = useState(null);
  const [saved, setSaved] = useState(false);
  const [openStart, setOpenStart] = useState(false);
  const [openEnd, setOpenEnd] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [isDayOff, setIsDayOff] = useState(false);

  const allSlots = generateTimeSlots();
  const slotItems = allSlots.map(t => ({label: t, value: t}));

  const handleDayPress = day => {
    setSelectedDate(day.dateString);
    setSaved(false);
    setStartTime(null);
    setEndTime(null);
    setIsDayOff(false);
  };

  const handleSave = async () => {
    if (!selectedDate) {
      alert('Please select a date.');
      return;
    }

    if (!isDayOff && (!startTime || !endTime)) {
      alert('Select both start and end time or mark the day as off.');
      return;
    }

    const startIndex = allSlots.indexOf(startTime);
    const endIndex = allSlots.indexOf(endTime);

    if (
      !isDayOff &&
      (startIndex === -1 || endIndex === -1 || endIndex <= startIndex)
    ) {
      alert('End time must be after start time.');
      return;
    }

    const overrideData = {
      [selectedDate]: isDayOff
        ? {dayOff: true}
        : {start: startTime, end: endTime},
    };

    try {
      const result = await updateUserProfile(user.uid, {
        scheduleOverrides: overrideData,
      });

      if (!result.success) throw new Error(result.message);
      setSaved(true);
      alert('Schedule override saved!');
    } catch (err) {
      console.error('Error saving override:', err);
      alert('Failed to save. Try again.');
    }
  };

  const toggleDayOff = () => {
    setIsDayOff(prev => !prev);
    if (!isDayOff) {
      setStartTime(null);
      setEndTime(null);
    }
  };

  return (
    <>
      <Header previousScreen={route?.params?.previousScreen} />
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Custom Day Overrides</Text>

          <Calendar
            onDayPress={handleDayPress}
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
            <>
              <Text style={styles.label}>Selected: {selectedDate}</Text>

              <View style={styles.toggleWrapper}>
                <Text style={styles.toggleLabel}>Mark this date as Off</Text>
                <Switch
                  value={isDayOff}
                  onValueChange={toggleDayOff}
                  thumbColor={isDayOff ? '#f06292' : '#ccc'}
                  trackColor={{true: '#f8bbd0', false: '#eee'}}
                />
              </View>

              <View style={styles.dropdownWrapper}>
                <Text style={styles.label}>Start Time:</Text>
                <DropDownPicker
                  open={openStart}
                  setOpen={setOpenStart}
                  value={startTime}
                  setValue={setStartTime}
                  items={slotItems}
                  setItems={() => {}}
                  style={styles.dropdown}
                  dropDownContainerStyle={styles.dropdownBox}
                  textStyle={styles.dropdownText}
                  placeholder="Start Time"
                  zIndex={2000}
                  maxHeight={300}
                  disabled={isDayOff}
                />
              </View>

              <View style={styles.dropdownWrapper}>
                <Text style={styles.label}>End Time:</Text>
                <DropDownPicker
                  open={openEnd}
                  setOpen={setOpenEnd}
                  value={endTime}
                  setValue={setEndTime}
                  items={slotItems}
                  setItems={() => {}}
                  style={styles.dropdown}
                  dropDownContainerStyle={styles.dropdownBox}
                  textStyle={styles.dropdownText}
                  placeholder="End Time"
                  zIndex={1000}
                  maxHeight={300}
                  disabled={isDayOff}
                />
              </View>
            </>
          )}
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>
              {saved ? 'Saved!' : 'Save Custom Schedule'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </>
  );
};

export default DailyScheduleEditorScreen;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff', padding: 20},
  scrollContainer: {paddingBottom: 80},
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
  toggleWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    alignItems: 'center',
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#444',
  },
  saveButton: {
    backgroundColor: '#f06292',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
