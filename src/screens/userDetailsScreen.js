import React, {useContext, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  TextInput,
} from 'react-native';
import {createUserWithEmailAndPassword} from 'firebase/auth';
import {auth} from '../firebase';
import {
  createUserDocument,
  createUsername,
  isUsernameTaken,
} from '../utils/firestore';
import {COUNTRIES, LANGUAGES} from '../utils/constants';
import {UserContext} from '../context/UserContext';
import generalStyles from '../assets/styles/generalStyles';
import DropDownPicker from 'react-native-dropdown-picker';
import {getFlexDirection} from '../utils/locale';

const UserDetailsScreen = ({route, navigation}) => {
  const {name, email, password} = route.params;
  const [type, setType] = useState('personal');
  const [country, setCountry] = useState('');
  const [language, setLanguage] = useState('');
  const [username, setUsername] = useState('');

  const {setUser} = useContext(UserContext);
  const [countryOpen, setCountryOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [countries, setCountries] = useState(
    COUNTRIES.map(count => ({
      label: count,
      value: count,
    })),
  );

  const [languages, setLanguages] = useState(
    LANGUAGES.map(lang => {
      const [key, label] = Object.entries(lang)[0];
      return {label, value: key};
    }),
  );
  const handleSignUp = async () => {
    if (!username || !country || !language) {
      alert('All fields required');
      return;
    }
    const trimmedUsername = username.trim().toLowerCase();
    try {
      const userCredential = await auth().createUserWithEmailAndPassword(
        email,
        password,
      );
      const userId = userCredential.user.uid;
      const taken = await isUsernameTaken(trimmedUsername);
      if (taken) {
        alert('Username already taken');
        return;
      }
      await auth().currentUser.reload();

      const created = await createUsername(trimmedUsername, userId);
      if (!created) {
        alert('Failed to reserve username');
        return;
      }

      await createUserDocument(userId, {
        name,
        type,
        country,
        language,
        username: trimmedUsername,
        hasSeenInstructions: false,
      });

      alert('Signed up successfully!');
      setUser({
        id: userId,
        email,
        name,
        type,
        country,
        language,
        username: username.trim(),
        hasSeenInstructions: false,
      });
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <TouchableWithoutFeedback
      onPress={() => {
        setCountryOpen(false);
        setLanguageOpen(false);
      }}>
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
              type === 'professional' && styles.optionSelected,
            ]}
            onPress={() => {
              setType('professional');
              setCountryOpen(false);
              setLanguageOpen(false);
            }}>
            <Text
              style={[
                styles.optionText,
                type === 'professional' && styles.optionTextSelected,
              ]}>
              Professional
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              generalStyles.button,
              generalStyles.smallestButton,
              styles.option,
              type === 'personal' && styles.optionSelected,
            ]}
            onPress={() => {
              setType('personal');
              setCountryOpen(false);
              setLanguageOpen(false);
            }}>
            <Text
              style={[
                styles.optionText,
                type === 'personal' && styles.optionTextSelected,
              ]}>
              Personal User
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
          setOpen={open => {
            setCountryOpen(open);
            if (open) {
              setLanguageOpen(false);
            }
          }}
          setValue={setCountry}
          setItems={setCountries}
          placeholder="Select your country"
          style={[styles.dropdown, generalStyles.marginBtmSM]}
          dropDownContainerStyle={styles.dropdownContainer}
          textStyle={styles.dropdownText}
          containerStyle={[styles.dropdownWrapper, {zIndex: 1000}]}
          closeOnBackPressed={true}
          closeOnBlur={true}
        />
        <Text
          style={[
            generalStyles.title,
            generalStyles.titleSection,
            generalStyles.marginBtmSM,
          ]}>
          Language
        </Text>
        <DropDownPicker
          open={languageOpen}
          value={language}
          items={languages}
          setOpen={open => {
            setLanguageOpen(open);
            if (open) {
              setCountryOpen(false);
            }
          }}
          setValue={setLanguage}
          setItems={setLanguages}
          placeholder="Select your language"
          style={[styles.dropdown, generalStyles.marginBtmLG]}
          dropDownContainerStyle={styles.dropdownContainer}
          textStyle={styles.dropdownText}
          containerStyle={[styles.dropdownWrapper, {zIndex: 999}]}
          closeOnBackPressed={true}
          closeOnBlur={true}
          dropDownDirection="BOTTOM"
        />
        <TouchableOpacity
          style={[
            generalStyles.button,
            generalStyles.smallestButton,
            generalStyles.buttonMain,
          ]}
          onPress={() => {
            setCountryOpen(false);
            setLanguageOpen(false);
            handleSignUp();
          }}>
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
    flexDirection: getFlexDirection('row'),
    justifyContent: 'space-between',
    gap: 10,
  },

  option: {
    borderWidth: 1,
    borderColor: '#C85D7C',
    color: '#C85D7C',
  },

  optionSelected: {
    borderColor: '#C85D7C',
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
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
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
    alignSelf: 'center',
  },
  textInput: {
    zIndex: 1001,
    borderWidth: 1,
    color: '#868e96',
    borderRadius: 25,
    borderColor: '#ccc',
    backgroundColor: 'white',
    paddingStart: 20,
    height: 51,
    justifyContent: 'center',
    alignItems: 'start',
  },
});

export default UserDetailsScreen;
