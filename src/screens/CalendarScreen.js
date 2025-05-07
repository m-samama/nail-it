import React, {useContext, useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Alert} from 'react-native';
import {Calendar} from 'react-native-calendars';
import {UserContext} from '../context/UserContext';
import {getUserById, updateUserProfile} from '../utils/firestore';
import {useSmartBack} from '../navigation/navigationHelpers';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';

const CalendarScreen = ({route, navigation}) => {
  useSmartBack();
  const {user} = useContext(UserContext);
  const previousScreen = route?.params?.previousScreen;
  const initialDate = user?.lastNailAppointment || null;
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [reminderSet, setReminderSet] = useState(false);
  const [maker, setMaker] = useState({});
  const [searchActive, setSearchActive] = false;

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
      const result = await updateUserProfile(user.uid, {
        lastNailAppointment: selectedDate,
        lastNailMaker: maker,
      });

      if (!result.success) throw new Error(result.message);

      Alert.alert('Saved', `You selected: ${selectedDate}`);
      setReminderSet(true);

      setTimeout(() => {
        Alert.alert('Reminder', 'Time for your next nail appointment? 💅');
      }, 10000);
    } catch (err) {
      console.error('Error saving appointment date:', err);
      Alert.alert('Error', 'Failed to save appointment date.');
    }
  };

  return (
    <>
      <Header previousScreen={previousScreen} />
      <View style={styles.container}>
        {searchActive && (
          <SearchBar
            onUserSelect={async userId => {
              const selectedUser = await getUserById(userId);
              if (!selectedUser) return;
              const chatId = await createOrGetSingleChat(
                user.uid,
                selectedUser.id,
              );
              if (chatId) {
                navigation.navigate('ChatRoom', {
                  chatId,
                  chatName: selectedUser.name,
                });
              }
            }}
          />
        )}
        {selectedDate && (
          <Text style={styles.lastDateText}>
            Last appointment: {selectedDate}{' '}
            {maker && (
              <Text style={styles.lastDateText}>
                Made By:{' '}
                <Text style={styles.maker}>
                  <TouchableOpacity
                    onPress={() => {
                      navigation.navigate('Home', {
                        screen: 'UserProfile',
                        params: {maker},
                      });
                    }}>
                    {maker}
                  </TouchableOpacity>
                </Text>
              </Text>
            )}
            ;
          </Text>
        )}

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

        <TouchableOpacity
          style={styles.saveButton}
          onPress={setSearchActive(true)}>
          <Text style={styles.saveButtonText}>
            {reminderSet ? 'Reminder Set!' : 'Save Appointment'}
          </Text>
        </TouchableOpacity>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, padding: 20, backgroundColor: '#fff'},
  title: {fontSize: 20, fontWeight: '600', marginBottom: 10},
  lastDateText: {marginBottom: 15, color: '#444'},
  saveButton: {
    backgroundColor: '#f06292',
    padding: 15,
    borderRadius: 10,
    marginTop: 30,
    alignItems: 'center',
  },
  saveButtonText: {color: '#fff', fontSize: 16, fontWeight: '600'},
  maker: {
    color: '#f06292',
  },
});

export default CalendarScreen;
