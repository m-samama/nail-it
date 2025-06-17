import React, {useState, useRef, useContext} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
  ActivityIndicator,
  Platform,
  I18nManager,
} from 'react-native';
import generalStyles from '../assets/styles/generalStyles';
import passwordIcon from '../assets/icons/password.png';
import hashIcon from '../assets/icons/hashtag.png';
import googleIcon from '../assets/icons/google.png';
import appleIcon from '../assets/icons/apple.png';
import facebookIcon from '../assets/icons/facebook.png';
import AppIcon from '../components/AppIcon';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import backIcon from '../assets/icons/backIcon.png';
import {useNavigation} from '@react-navigation/native';
import {UserContext} from '../context/UserContext';
import auth from '@react-native-firebase/auth';
import {loginWithGoogle} from '../utils/auth';
import i18n from '../i18n/i18n';

const SignUpScreen = ({navigation}) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const {setOnboardingParams, setAuthState, setUser} = useContext(UserContext);
  const nav = useNavigation();
  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);
  const repeatPasswordInputRef = useRef(null);

  const toggleAgree = () => setAgreed(!agreed);

  const validateEmail = email => {
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return regex.test(email);
  };

  const validatePassword = password => {
    const minLength = password.length >= 6;
    const hasUppercase = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[\W_]/.test(password);
    const isNotCommon = !['123456', 'password', 'qwerty'].includes(
      password.toLowerCase(),
    );

    return (
      minLength && hasUppercase && hasNumber && hasSpecialChar && isNotCommon
    );
  };

  const handleNext = async () => {
    Keyboard.dismiss();

    if (!agreed) {
      Alert.alert(
        'Terms Required',
        'Please agree to the Terms & Conditions to continue.',
      );
      return;
    }

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (!trimmedName || !trimmedEmail || !password || !repeatPassword) {
      Alert.alert('Missing Info', 'All fields are required.');
      return;
    }

    if (!validateEmail(trimmedEmail)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    if (!validatePassword(password)) {
      Alert.alert(
        'Weak Password',
        'Password must be at least 6 characters and include uppercase, number, and special character.',
      );
      return;
    }

    if (password !== repeatPassword) {
      Alert.alert(
        "Passwords Don't Match",
        'Please make sure your passwords match.',
      );
      return;
    }

    setLoading(true);
    try {
      const userCredential = await auth().createUserWithEmailAndPassword(
        trimmedEmail,
        password,
      );
      const firebaseUser = userCredential.user;

      setOnboardingParams({
        name: trimmedName,
        email: trimmedEmail,
        password,
        isSocial: false,
        uid: firebaseUser.uid,
        profileImage: '',
      });

      setAuthState('incomplete');
    } catch (error) {
      console.error('❌ Sign-up error:', error);
      Alert.alert(
        'Sign Up Error',
        error.message || 'Something went wrong. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const {firebaseUser, userDoc} = await loginWithGoogle();
      const uid = firebaseUser.uid;

      if (!userDoc?.userName || !userDoc?.country) {
        setOnboardingParams({
          name: firebaseUser.displayName || '',
          email: firebaseUser.email,
          profileImage: firebaseUser.photoURL || '',
          isSocial: true,
          uid,
        });

        setAuthState('incomplete');
        return;
      }

      const lang = userDoc.language || 'en';
      i18n.changeLanguage(lang);
      const shouldBeRTL = lang === 'he';
      if (I18nManager.isRTL !== shouldBeRTL) {
        I18nManager.allowRTL(shouldBeRTL);
        I18nManager.forceRTL(shouldBeRTL);
      }

      setUser({id: uid, email: firebaseUser.email, ...userDoc});
      setAuthState('authenticated');
    } catch (error) {
      console.error('❌ Google sign-up error:', error);
      Alert.alert('Google Sign Up Failed', error.message || 'Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}}
      enableOnAndroid={true}
      extraHeight={100}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          {/* Header */}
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

          {/* Social Buttons */}
          <TouchableOpacity
            style={[
              generalStyles.button,
              generalStyles.buttonBlack,
              generalStyles.marginBtmSM,
            ]}>
            <View style={generalStyles.buttonContainer}>
              <AppIcon iconSource={facebookIcon} color="white" social />
              <Text style={[styles.BtnTextFlex, generalStyles.buttonText]}>
                Sign up With Facebook
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              generalStyles.button,
              generalStyles.buttonBlack,
              generalStyles.marginBtmSM,
            ]}
            onPress={handleGoogleLogin}
            disabled={loading}>
            <View style={generalStyles.buttonContainer}>
              <AppIcon iconSource={googleIcon} color="white" social />
              <Text style={[styles.BtnTextFlex, generalStyles.buttonText]}>
                Sign up With Google
              </Text>
            </View>
          </TouchableOpacity>

          {Platform.OS === 'ios' && (
            <TouchableOpacity
              style={[
                generalStyles.button,
                generalStyles.buttonBlack,
                generalStyles.marginBtmSM,
              ]}
              disabled>
              <View style={generalStyles.buttonContainer}>
                <AppIcon iconSource={appleIcon} color="white" social />
                <Text style={[styles.BtnTextFlex, generalStyles.buttonText]}>
                  Sign up With Apple
                </Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Name Input */}
          <View
            style={[
              generalStyles.inputContainer,
              generalStyles.marginBtmSM,
              generalStyles.marginTopMD,
            ]}>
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

          {/* Email Input */}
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
              autoCapitalize="none"
            />
          </View>

          {/* Password Input */}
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
              returnKeyType="next"
              onSubmitEditing={() => repeatPasswordInputRef.current?.focus()}
            />
          </View>

          {/* Repeat Password Input */}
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

          {/* Checkbox */}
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

          {/* Next Button */}
          <TouchableOpacity
            style={[
              generalStyles.button,
              generalStyles.buttonMain,
              generalStyles.smallestButton,
            ]}
            onPress={handleNext}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={generalStyles.buttonText}>Next</Text>
            )}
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
    alignItems: 'center',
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
  },
  linkText: {
    color: 'blue',
    textDecorationLine: 'underline',
  },
  textCheckbox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 40,
    alignItems: 'center',
  },
  headerText: {
    marginEnd: 10,
  },
  iconStyle: {
    position: 'absolute',
    start: 0,
    bottom: 0,
  },
  BtnTextFlex: {
    flex: 1,
    marginEnd: 25,
  },
});

export default SignUpScreen;
