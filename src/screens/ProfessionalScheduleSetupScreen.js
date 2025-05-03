import React, {useState, useContext, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  ScrollView,
  Switch,
} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import {updateUserProfile} from '../utils/firestore';
import {UserContext} from '../context/UserContext';
import {getUserDocument} from '../utils/firestore';
const {height: screenHeight} = Dimensions.get('window');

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

const daysOfWeek = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const ProfessionalScheduleSetupScreen = () => {
  const {user} = useContext(UserContext);

  const [selectedDay, setSelectedDay] = useState('Sunday');
  const [openDay, setOpenDay] = useState(false);
  const [openStart, setOpenStart] = useState(false);
  const [openEnd, setOpenEnd] = useState(false);

  const [applyToAll, setApplyToAll] = useState(false);

  const [dayItems, setDayItems] = useState(
    daysOfWeek.map(day => ({label: day, value: day})),
  );

  const allSlots = generateTimeSlots();
  const slotItems = allSlots.map(t => ({label: t, value: t}));

  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);

  const [selectedSlotsByDay, setSelectedSlotsByDay] = useState(
    daysOfWeek.reduce((acc, day) => ({...acc, [day]: []}), {}),
  );

  const [offDays, setOffDays] = useState(
    daysOfWeek.reduce((acc, day) => ({...acc, [day]: false}), {}),
  );
  const isOffDay = offDays[selectedDay];

  const applyTimeRange = async () => {
    if (selectedSlotsByDay[selectedDay]?.length === 0 && !applyToAll) {
      // We're marking this day as "off" — save it without needing times
      try {
        const result = await updateUserProfile(user.uid, {
          defaultSchedule: selectedSlotsByDay,
        });

        if (!result.success) throw new Error(result.message);
        alert('Schedule saved!');
      } catch (err) {
        console.error('Error saving schedule:', err);
        alert('Failed to save schedule. Try again.');
      }
      return;
    }

    const startIndex = allSlots.indexOf(startTime);
    const endIndex = allSlots.indexOf(endTime);

    if (startIndex === -1 || endIndex === -1 || endIndex <= startIndex) {
      alert('End time must be after start time');
      return;
    }

    const selectedRange = allSlots.slice(startIndex, endIndex + 1);
    const updatedSchedule = {...selectedSlotsByDay};

    if (applyToAll) {
      daysOfWeek.forEach(day => {
        updatedSchedule[day] = selectedRange;
      });
    } else {
      updatedSchedule[selectedDay] = selectedRange;
    }

    setSelectedSlotsByDay(updatedSchedule);

    try {
      const result = await updateUserProfile(user.uid, {
        defaultSchedule: updatedSchedule,
      });

      if (!result.success) throw new Error(result.message);
      alert('Schedule saved!');
    } catch (err) {
      console.error('Error saving schedule:', err);
      alert('Failed to save schedule. Try again.');
    }
  };
  useEffect(() => {
    const loadSchedule = async () => {
      try {
        const userDoc = await getUserDocument(user.uid);
        if (userDoc?.defaultSchedule) {
          setSelectedSlotsByDay(userDoc.defaultSchedule);
        }
      } catch (err) {
        console.error('Failed to load schedule:', err);
      }
    };

    loadSchedule();
  }, []);
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={{paddingBottom: 40}}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Default Working Hours</Text>

        <View style={styles.dropdownWrapper}>
          <Text style={styles.label}>Select Day:</Text>
          <DropDownPicker
            open={openDay}
            setOpen={setOpenDay}
            value={selectedDay}
            setValue={setSelectedDay}
            items={dayItems}
            setItems={setDayItems}
            style={styles.dropdown}
            dropDownContainerStyle={styles.dropdownBox}
            textStyle={styles.dropdownText}
            placeholder="Select a day"
            zIndex={3000}
            listMode="SCROLLVIEW"
            maxHeight={300}
            dropDownDirection="AUTO"
          />
        </View>

        <View style={styles.toggleWrapper}>
          <Text style={styles.toggleLabel}>Mark as Off Day</Text>
          <Switch
            value={isOffDay}
            onValueChange={isOff => {
              setOffDays(prev => ({...prev, [selectedDay]: isOff}));
              setSelectedSlotsByDay(prev => ({
                ...prev,
                [selectedDay]: isOff ? [] : [],
              }));
              if (!isOff) {
                setStartTime(null);
                setEndTime(null);
              }
            }}
            thumbColor={isOffDay ? '#f06292' : '#ccc'}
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
            style={[styles.dropdown, isOffDay && styles.disabledDropdown]}
            dropDownContainerStyle={[
              styles.dropdownBox,
              isOffDay && styles.disabledDropdownBox,
            ]}
            textStyle={[styles.dropdownText, isOffDay && styles.disabledText]}
            placeholder="Start Time"
            zIndex={2000}
            listMode="SCROLLVIEW"
            maxHeight={300}
            dropDownDirection="AUTO"
            disabled={isOffDay}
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
            style={[styles.dropdown, isOffDay && styles.disabledDropdown]}
            dropDownContainerStyle={[
              styles.dropdownBox,
              isOffDay && styles.disabledDropdownBox,
            ]}
            textStyle={[styles.dropdownText, isOffDay && styles.disabledText]}
            placeholder="End Time"
            zIndex={1000}
            listMode="SCROLLVIEW"
            maxHeight={300}
            dropDownDirection="AUTO"
            disabled={isOffDay}
          />
        </View>

        <View style={styles.toggleWrapper}>
          <Text style={styles.toggleLabel}>Apply to All Days</Text>
          <Switch
            value={applyToAll}
            onValueChange={setApplyToAll}
            thumbColor={applyToAll ? '#f06292' : '#ccc'}
            trackColor={{true: '#f8bbd0', false: '#eee'}}
          />
        </View>

        <TouchableOpacity
          style={styles.generateButton}
          onPress={applyTimeRange}>
          <Text style={styles.generateText}>Apply Schedule</Text>
        </TouchableOpacity>

        <View style={styles.previewBox}>
          <Text style={styles.previewTitle}>Current Schedule</Text>
          {daysOfWeek.map(day => {
            const slots = selectedSlotsByDay[day];
            const isOff = offDays[day];
            const display = isOff
              ? 'Day Off'
              : slots.length > 1
              ? `${slots[0]} - ${slots[slots.length - 1]}`
              : '—';
            return (
              <Text style={styles.previewSlots} key={day}>
                {day}: {display}
              </Text>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfessionalScheduleSetupScreen;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff', paddingTop: 10},
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 10,
    textAlign: 'center',
  },
  dropdownWrapper: {
    marginHorizontal: 20,
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#444',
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
  disabledDropdown: {
    backgroundColor: '#f0f0f0',
    borderColor: '#ccc',
  },
  disabledDropdownBox: {
    backgroundColor: '#f0f0f0',
    borderColor: '#ccc',
  },
  disabledText: {
    color: '#aaa',
  },
  generateButton: {
    marginHorizontal: 20,
    backgroundColor: '#f06292',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  generateText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  toggleWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#444',
  },
  previewBox: {
    marginHorizontal: 20,
    backgroundColor: '#fce4ec',
    padding: 12,
    borderRadius: 10,
    marginBottom: 50,
    alignItems: 'center',
  },
  previewTitle: {
    fontWeight: '600',
    marginBottom: 6,
    color: '#c2185b',
    fontSize: 16,
  },
  previewSlots: {
    fontSize: 14,
    color: '#444',
    marginBottom: 3,
    textAlign: 'center',
  },
});
