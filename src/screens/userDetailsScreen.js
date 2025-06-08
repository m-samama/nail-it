import React, {useContext, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  TextInput,
} from 'react-native';
import {auth} from '../firebase';
import {COUNTRIES} from '../utils/constants';
import {UserContext} from '../context/UserContext';
import generalStyles from '../assets/styles/generalStyles';
import DropDownPicker from 'react-native-dropdown-picker';
import firestore from '@react-native-firebase/firestore';
import {isUsernameTaken} from '../utils/firestore';

const UserDetailsScreen = ({route, navigation}) => {
  const {
    name = '',
    email = '',
    password = null,
    isSocial = false,
    profileImage = '',
    uid = '',
  } = route.params || {};

  const [type, setType] = useState('personal');
  const [country, setCountry] = useState('');
  const [username, setUsername] = useState('');
  const {setUser} = useContext(UserContext);

  const [countryOpen, setCountryOpen] = useState(false);
  const [countries, setCountries] = useState(
    COUNTRIES.map(c => ({label: c, value: c})),
  );

  const handleSignUp = async () => {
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

    try {
      if (!isSocial && (!email || !password)) {
        throw new Error('Email and password required');
      }

      let finalUid = uid; // Fallback for social login

      if (!isSocial) {
        const userCredential = await auth().createUserWithEmailAndPassword(
          email,
          password,
        );
        const user = userCredential.user;
        await user.getIdToken(true);
        await new Promise(resolve => setTimeout(resolve, 500));
        finalUid = user.uid; // 🔥 This was missing!
      }

      if (!finalUid) throw new Error('User ID missing');

      const taken = await isUsernameTaken(trimmedUsername);
      if (taken) {
        alert('Username is already taken');
        return;
      }
      console.log(finalUid);

      const userData = {
        name,
        type,
        country,
        userName: trimmedUsername,
        hasSeenInstructions: false,
        profileImage,
      };
      console.log('👤 Auth UID:', auth().currentUser?.uid);
      console.log('📦 Final UID:', finalUid);

      await firestore().runTransaction(async t => {
        const userRef = firestore().collection('users').doc(finalUid);
        const usernameRef = firestore()
          .collection('usernames')
          .doc(trimmedUsername);
        t.set(userRef, userData, {merge: true});
        t.set(usernameRef, {uid: finalUid});
      });

      setUser({id: finalUid, email, ...userData});
      navigation.reset({index: 0, routes: [{name: 'Instructions'}]});
    } catch (err) {
      console.error('🔥 Sign-up error:', err);
      alert(err?.message || 'Signup failed');
    }
  };

  return (
    <TouchableWithoutFeedback onPress={() => setCountryOpen(false)}>
      <View style={styles.container}>
        <Text style={generalStyles.title}>Sign Up</Text>
        <Text
          style={[
            generalStyles.title,
            generalStyles.marginTopMD,
            generalStyles.marginBtmSM,
            generalStyles.titleSection,
          ]}>
          Are You
        </Text>

        <View
          style={[
            generalStyles.buttonContainer,
            styles.optionContainer,
            generalStyles.marginBtmMD,
          ]}>
          <TouchableOpacity
            style={[
              generalStyles.button,
              generalStyles.smallestButton,
              styles.option,
              type === 'personal' && styles.optionSelected,
            ]}
            onPress={() => setType('personal')}>
            <Text
              style={[
                styles.optionText,
                type === 'personal' && styles.optionTextSelected,
              ]}>
              Personal User
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              generalStyles.button,
              generalStyles.smallestButton,
              styles.option,
              type === 'professional' && styles.optionSelected,
            ]}
            onPress={() => setType('professional')}>
            <Text
              style={[
                styles.optionText,
                type === 'professional' && styles.optionTextSelected,
              ]}>
              Professional
            </Text>
          </TouchableOpacity>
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
          onPress={handleSignUp}>
          <Text style={generalStyles.buttonText}>Sign Up</Text>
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
