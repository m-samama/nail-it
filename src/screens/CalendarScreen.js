import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import {Calendar} from 'react-native-calendars';
import {UserContext} from '../context/UserContext';
import {getUserById, getUserMaker, updateUserProfile} from '../utils/firestore';
import {useSmartBack} from '../navigation/navigationHelpers';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import {useTranslation} from 'react-i18next';
import {getFlexDirection, getTextStyle} from '../utils/locale';
import {scheduleAppointmentNotifications} from '../utils/notifications';
import messaging from '@react-native-firebase/messaging';

const CalendarScreen = ({route, navigation}) => {
  useSmartBack();
  const {user} = useContext(UserContext);
  const previousScreen = route?.params?.previousScreen;
  const {t} = useTranslation();
  const [selectedDate, setSelectedDate] = useState(
    user?.lastNailAppointment || null,
  );
  const [reminderSet, setReminderSet] = useState(false);
  const [maker, setMaker] = useState(null);
  const [makerModalVisible, setMakerModalVisible] = useState(false);
  const [noUsersFound, setNoUsersFound] = useState(false);

  useEffect(() => {
    const fetchMaker = async () => {
      const existingMaker = await getUserMaker(user.id);
      if (existingMaker) {
        setMaker(existingMaker);
      }
    };
    fetchMaker();
  }, []);

  const handleDayPress = day => {
    setSelectedDate(day.dateString);
    setMakerModalVisible(true);
    setNoUsersFound(false);
  };

  // const handleUserSelect = async userId => {
  //   try {
  //     const selectedUser = await getUserById(userId);
  //     if (!selectedUser) return;

  //     const fcmToken = await messaging().getToken(); // ← grab current token
  //     const appointmentDate = new Date(selectedDate);
  //     const timestamp = appointmentDate.getTime();

  //     await updateUserProfile(user.id, {
  //       lastNailAppointment: selectedDate,
  //       lastNailMaker: selectedUser,
  //       fcmToken, // 👈 you’ll use this in the server to send push
  //       appointmentTimestamp: timestamp, // 👈 for remote scheduler
  //     });

  //     setMaker(selectedUser);
  //     setMakerModalVisible(false);
  //     setReminderSet(true);
  //     Alert.alert(
  //       t('CalendarScreen.saved'),
  //       `${t('CalendarScreen.appointment_set')} ${selectedUser.name}`,
  //     );

  //     // Local fallback / hybrid support
  //     await scheduleAppointmentNotifications(selectedUser.name);
  //   } catch (err) {
  //     console.error('🔥 Error saving maker:', err);
  //     Alert.alert('Error', 'Could not save nail artist.');
  //   }
  // };
  const handleUserSelect = async userId => {
    try {
      const selectedUser = await getUserById(userId);
      if (!selectedUser) return;

      await updateUserProfile(user.id, {
        lastNailAppointment: selectedDate,
        lastNailMaker: selectedUser,
      });

      setMaker(selectedUser);
      setMakerModalVisible(false);
      setReminderSet(true);
      Alert.alert(
        t('CalendarScreen.saved'),
        `${t('CalendarScreen.appointment_set')} ${selectedUser.name}`,
      );

      await scheduleAppointmentNotifications(selectedDate, selectedUser.name);
    } catch (err) {
      console.error('🔥 Error saving maker:', err);
      Alert.alert('Error', 'Could not save nail artist.');
    }
  };
  return (
    <>
      <Header previousScreen={previousScreen} />
      <View style={styles.container}>
        {selectedDate && (
          <Text style={[styles.lastDateText, getTextStyle()]}>
            {t('CalendarScreen.last_appointment')} {selectedDate}
          </Text>
        )}
        {maker?.name && (
          <Text style={[styles.lastDateText, getTextStyle()]}>
            {t('CalendarScreen.made_by')}{' '}
            <Text
              style={[styles.maker, getTextStyle()]}
              onPress={() =>
                navigation.navigate('Home', {
                  screen: 'UserProfile',
                  params: {userId: maker.id},
                })
              }>
              {maker.name}
            </Text>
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
          onPress={() => {
            if (!selectedDate) {
              Alert.alert(t('CalendarScreen.select_a_date_first'));
            } else {
              setMakerModalVisible(true);
              setNoUsersFound(false);
            }
          }}>
          <Text style={[styles.saveButtonText, getTextStyle()]}>
            {reminderSet
              ? t('CalendarScreen.reminder_set')
              : t('CalendarScreen.pick_nail_artist')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* MODAL */}
      <Modal visible={makerModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={[styles.title, getTextStyle()]}>
                {t('CalendarScreen.who_did_your_nails')}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setMakerModalVisible(false);
                  setNoUsersFound(false);
                }}>
                <Text style={[styles.closeIcon, getTextStyle()]}>✕</Text>
              </TouchableOpacity>
            </View>

            <SearchBar
              onUserSelect={handleUserSelect}
              onNoResults={setNoUsersFound}
            />

            {noUsersFound && (
              <TouchableOpacity
                style={styles.saveAnywayButton}
                onPress={async () => {
                  try {
                    await updateUserProfile(user.id, {
                      lastNailAppointment: selectedDate,
                      lastNailMaker: null,
                    });
                    setMaker(null);
                    setMakerModalVisible(false);
                    setReminderSet(true);
                    Alert.alert(
                      t('CalendarScreen.saved'),
                      t('CalendarScreen.saved_without_artist'),
                    );
                    setTimeout(() => {
                      Alert.alert(
                        'Reminder',
                        'Time for your next nail appointment? 💅',
                      );
                    }, 10000);
                  } catch (err) {
                    console.error(
                      '🔥 Error saving appointment without maker:',
                      err,
                    );
                    Alert.alert('Error', 'Could not save appointment.');
                  }
                }}>
                <Text style={[styles.saveAnywayText, getTextStyle()]}>
                  {t('CalendarScreen.save_without_artist')}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => {
                setMakerModalVisible(false);
                setNoUsersFound(false);
              }}
              style={styles.cancelButton}>
              <Text style={[styles.cancelText, getTextStyle()]}>
                {t('CalendarScreen.cancel')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, padding: 20, backgroundColor: '#fff'},
  title: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  modalHeader: {
    flexDirection: getFlexDirection('row'),
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  closeIcon: {
    fontSize: 22,
    color: '#999',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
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
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FDF3F3',
    width: '90%',
    maxHeight: '80%',
    borderRadius: 20,
    padding: 20,
    elevation: 8,
    shadowColor: '#C85D7C',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 4},
  },
  cancelButton: {
    marginTop: 30,
    padding: 12,
    backgroundColor: '#ddd',
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelText: {
    color: '#333',
    fontSize: 16,
  },
  saveAnywayButton: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#f06292',
    borderRadius: 8,
    alignItems: 'center',
  },
  saveAnywayText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default CalendarScreen;
