import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import generalStyles from '../assets/styles/generalStyles';
import passwordIcon from '../assets/icons/password.png';
import hashIcon from '../assets/icons/hashtag.png';
import AppIcon from '../components/AppIcon';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import backIcon from '../assets/icons/backIcon.png';
import {useNavigation} from '@react-navigation/native';
const SignUpScreen = ({navigation}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [name, setName] = useState('');
  const [agreed, setAgreed] = useState(false);
  const nav = useNavigation();
  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);
  const repeatPasswordInputRef = useRef(null);

  const toggleAgree = () => {
    setAgreed(!agreed);
  };

  const handleNext = async () => {
    if (!agreed) {
      alert('Please agree to the Terms & Conditions to continue.');
      return;
    }
    if (!email || !password || !name) {
      alert('Please fill in all fields.');
      return;
    }
    if (password !== repeatPassword) {
      alert("Passwords don't match!");
      return;
    }
    navigation.navigate('UserDetails', {
      name,
      email,
      password,
      isSocial: false,
      profileImage: '',
    });
  };
  // const handleGoogleLogin = async () => {
  //   setLoading(true);
  //   try {
  //     const {firebaseUser, userDoc} = await loginWithGoogle();
  //     const uid = firebaseUser.uid;

  //     if (!userDoc?.userName) {
  //       navigation.reset({
  //         index: 0,
  //         routes: [
  //           {
  //             name: 'UserDetails',
  //             params: {
  //               name: firebaseUser.displayName || '',
  //               email: firebaseUser.email,
  //               profileImage: firebaseUser.photoURL || '',
  //               isSocial: true,
  //               uid,
  //             },
  //           },
  //         ],
  //       });
  //       return;
  //     }

  //     const lang = userDoc.language || 'en';
  //     i18n.changeLanguage(lang);
  //     const shouldBeRTL = lang === 'he';
  //     if (I18nManager.isRTL !== shouldBeRTL) {
  //       I18nManager.forceRTL(shouldBeRTL);
  //       I18nManager.allowRTL(shouldBeRTL);
  //     }

  //     setUser({uid, email: firebaseUser.email, ...userDoc});
  //     Alert.alert('Success', 'Logged in successfully!');
  //   } catch (error) {
  //     console.log('Google login error:', error);
  //     Alert.alert('Error', error.message || 'Google login failed');
  //   }
  //   setLoading(false);
  // };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}}
      enableOnAndroid={true}
      extraHeight={100}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          <View style={styles.headerContainer}>
            <View style={styles.iconStyle}>
              <TouchableOpacity onPress={() => nav.goBack()}>
                <AppIcon iconSource={backIcon} color={'black'} size={32} />
              </TouchableOpacity>
            </View>
            <Text style={[generalStyles.title, styles.headerText]}>
              Sign Up
            </Text>
          </View>
          <View
            style={[generalStyles.inputContainer, generalStyles.marginBtmSM]}>
            <TextInput
              style={[generalStyles.marginStrtSM, generalStyles.textInput]}
              placeholder="Enter your name"
              placeholderTextColor="black"
              value={name}
              onChangeText={setName}
              returnKeyType="next"
              onSubmitEditing={() => emailInputRef.current?.focus()}
            />
          </View>
          <View
            style={[generalStyles.inputContainer, generalStyles.marginBtmSM]}>
            <AppIcon iconSource={hashIcon} color={'black'} size={20} />
            <TextInput
              ref={emailInputRef}
              style={generalStyles.textInput}
              placeholder="Enter email address"
              placeholderTextColor="black"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              returnKeyType="next"
              onSubmitEditing={() => passwordInputRef.current?.focus()}
            />
          </View>
          <View
            style={[generalStyles.inputContainer, generalStyles.marginBtmSM]}>
            <AppIcon iconSource={passwordIcon} color={'black'} size={20} />
            <TextInput
              ref={passwordInputRef}
              style={generalStyles.textInput}
              placeholder="Enter password"
              placeholderTextColor="black"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="off"
              textContentType="oneTimeCode"
              returnKeyType="next"
              onSubmitEditing={() => repeatPasswordInputRef.current?.focus()}
            />
          </View>
          <View
            style={[generalStyles.inputContainer, generalStyles.marginBtmSM]}>
            <AppIcon iconSource={passwordIcon} color={'black'} size={20} />
            <TextInput
              ref={repeatPasswordInputRef}
              style={generalStyles.textInput}
              placeholder="Enter password again"
              placeholderTextColor="black"
              value={repeatPassword}
              onChangeText={setRepeatPassword}
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={handleNext}
            />
          </View>
          <View
            style={[
              styles.checkboxRow,
              generalStyles.marginBtmSM,
              generalStyles.marginStrtXL,
            ]}>
            <TouchableOpacity
              style={[styles.checkbox, agreed && styles.checkboxChecked]}
              onPress={toggleAgree}>
              {agreed && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
            <View style={styles.textCheckbox}>
              <Text style={styles.termsText}>I agree to the </Text>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('WebView', {
                    url: 'https://petervol27.github.io/nailit-legal/terms',
                    title: 'Terms & Conditions',
                  })
                }>
                <Text style={styles.linkText}>Terms & Conditions</Text>
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity
            style={[
              generalStyles.button,
              generalStyles.buttonMain,
              generalStyles.smallestButton,
            ]}
            onPress={handleNext}>
            <Text style={[generalStyles.buttonText]}>Next</Text>
          </TouchableOpacity>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAwareScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  checkboxRow: {
    flexDirection: 'row',
    textAlign: 'center',
    justifyContent: 'start',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderColor: '#ced4da',
    backgroundColor: '#ced4da',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#C85D7C',
    borderColor: '#C85D7C',
  },
  checkmark: {
    color: '#fff',
    fontWeight: 'bold',
  },
  termsText: {
    marginStart: 8,
    fontSize: 16,
    textAlign: 'center',
  },
  linkText: {
    color: 'blue',
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
  textCheckbox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 70,
    alignItems: 'center',
    textAlign: 'center',
  },
  headerText: {marginEnd: 10},
  iconStyle: {position: 'absolute', start: 0, bottom: 0},
});

export default SignUpScreen;
