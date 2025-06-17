import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  TextInput,
  ActivityIndicator,
  Keyboard,
  Alert,
} from 'react-native';
import {auth} from '../firebase';
import {COUNTRIES} from '../utils/constants';
import {UserContext} from '../context/UserContext';
import generalStyles from '../assets/styles/generalStyles';
import DropDownPicker from 'react-native-dropdown-picker';
import {createUsername, createUserDocument} from '../utils/firestore';
import firestore from '@react-native-firebase/firestore';

const UserDetailsScreen = ({route, navigation}) => {
  const [type, setType] = useState('personal');
  const [country, setCountry] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const {setUser, onboardingParams, setAuthState} = useContext(UserContext);
  const {
    name = '',
    email = '',
    password = null,
    isSocial = false,
    profileImage = '',
    uid = '',
  } = onboardingParams || {};
  const [countryOpen, setCountryOpen] = useState(false);
  const [countries, setCountries] = useState(
    COUNTRIES.map(c => ({label: c, value: c})),
  );
  useEffect(() => {
    if (!onboardingParams || !onboardingParams.uid) {
      Alert.alert(
        'Missing Info',
        'Something went wrong. Returning to login screen...',
        [
          {
            text: 'OK',
            onPress: async () => {
              await auth().signOut();
              navigation.reset({index: 0, routes: [{name: 'Welcome'}]});
            },
          },
        ],
      );
    }
  }, []);
  const handleSignUp = async () => {
    Keyboard.dismiss();

    if (!username || !country) {
      alert('All fields are required');
      return;
    }

    const trimmedUsername = username.trim().toLowerCase();
    const isValid = /^[a-z0-9_]+$/.test(trimmedUsername);
    if (!isValid) {
      alert('Username must be a-z, 0-9, _ only');
      return;
    }

    setLoading(true);
    try {
      let finalUid = uid;

      // Wait for currentUser to sync
      let retries = 0;
      while (!auth().currentUser && retries < 10) {
        await new Promise(res => setTimeout(res, 200));
        retries++;
      }

      const firebaseUser = auth().currentUser;
      if (!firebaseUser)
        throw new Error('Authentication failed. Please try again.');

      finalUid = firebaseUser.uid;

      const reserved = await createUsername(trimmedUsername, finalUid);
      if (!reserved) {
        alert('Username already taken. Please try another.');
        return;
      }

      const language = 'en'; // Replace with dynamic language if needed
      const userData = {
        name,
        type,
        country,
        userName: trimmedUsername,
        hasSeenInstructions: false,
        profileImage,
        email: firebaseUser.email,
        language,
        createdAt: firestore.FieldValue.serverTimestamp(),
        isProfileComplete: true,
      };

      const result = await createUserDocument(finalUid, userData);
      if (!result.success) {
        alert(result.message || 'Failed to create user profile.');
        return;
      }

      setUser({id: finalUid, ...userData});
      setAuthState('authenticated');
    } catch (err) {
      console.error('🔥 Sign-up error:', err);
      alert(err.message || 'Sign-up failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <Text style={generalStyles.title}>Complete Your Profile</Text>

        <Text
          style={[
            generalStyles.title,
            generalStyles.titleSection,
            generalStyles.marginBtmSM,
          ]}>
          Are You
        </Text>

        <View style={[generalStyles.buttonContainer, styles.optionContainer]}>
          {['personal', 'professional'].map(t => (
            <TouchableOpacity
              key={t}
              style={[
                generalStyles.button,
                generalStyles.smallestButton,
                styles.option,
                type === t && styles.optionSelected,
              ]}
              onPress={() => setType(t)}>
              <Text
                style={[
                  styles.optionText,
                  type === t && styles.optionTextSelected,
                ]}>
                {t === 'personal' ? 'Personal User' : 'Professional'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text
          style={[
            generalStyles.title,
            generalStyles.titleSection,
            generalStyles.marginBtmSM,
          ]}>
          Username
        </Text>
        <View style={[styles.dropdownWrapper, styles.textInput]}>
          <TextInput
            style={styles.dropdownInput}
            placeholder="Choose a unique username"
            placeholderTextColor="#868e96"
            value={username}
            onChangeText={text => setUsername(text.trim())}
            autoCapitalize="none"
          />
        </View>

        <Text
          style={[
            generalStyles.title,
            generalStyles.titleSection,
            generalStyles.marginBtmSM,
          ]}>
          Country
        </Text>
        <DropDownPicker
          open={countryOpen}
          value={country}
          items={countries}
          setOpen={setCountryOpen}
          setValue={setCountry}
          setItems={setCountries}
          placeholder="Select your country"
          style={[styles.dropdown, generalStyles.marginBtmSM]}
          dropDownContainerStyle={styles.dropdownContainer}
          textStyle={styles.dropdownText}
          containerStyle={[styles.dropdownWrapper, {zIndex: 1000}]}
          closeOnBackPressed
          closeOnBlur
        />

        <TouchableOpacity
          style={[
            generalStyles.button,
            generalStyles.smallestButton,
            generalStyles.buttonMain,
          ]}
          onPress={handleSignUp}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={generalStyles.buttonText}>Sign Up</Text>
          )}
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  optionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  option: {
    borderWidth: 1,
    borderColor: '#C85D7C',
  },
  optionSelected: {
    backgroundColor: '#C85D7C',
  },
  optionText: {
    color: '#C85D7C',
    fontSize: 16,
  },
  optionTextSelected: {
    color: '#fff',
  },
  dropdown: {
    width: '100%',
    height: 51,
    borderRadius: 25,
    borderColor: '#ccc',
    paddingStart: 20,
  },
  dropdownText: {
    color: '#868e96',
  },
  dropdownContainer: {
    borderColor: '#ccc',
    borderRadius: 25,
  },
  dropdownWrapper: {
    marginBottom: 15,
    width: '100%',
  },
  textInput: {
    zIndex: 1001,
    borderWidth: 1,
    borderRadius: 25,
    borderColor: '#ccc',
    backgroundColor: 'white',
    paddingStart: 20,
    height: 51,
    justifyContent: 'center',
  },
});

export default UserDetailsScreen;
