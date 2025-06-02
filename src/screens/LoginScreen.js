import React, {useState, useContext, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
  I18nManager,
} from 'react-native';
import AppIcon from '../components/AppIcon';
import hashIcon from '../assets/icons/hashtag.png';
import googleIcon from '../assets/icons/google.png';
import appleIcon from '../assets/icons/apple.png';
import facebookIcon from '../assets/icons/facebook.png';
import passwordIcon from '../assets/icons/password.png';
import {auth} from '../firebase';
import {UserContext} from '../context/UserContext';
import generalStyles from '../assets/styles/generalStyles';
import {getUserDocument} from '../utils/firestore';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {loginWithGoogle} from '../utils/auth'; // ✅ Import Google login function
import {validate as validateEmail} from 'email-validator';
import backIcon from '../assets/icons/backIcon.png';
import {useNavigation} from '@react-navigation/native';
import i18n from '../i18n/i18n';
const LoginScreen = ({navigation}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const {setUser} = useContext(UserContext);
  const passwordInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const nav = useNavigation();

  // 🔹 Handle Email/Password Login
  const handleLogin = async () => {
    setLoading(true);

    if (!email || !password) {
      Alert.alert('Missing Fields', 'Please enter both email and password.');
      setLoading(false);
      return;
    }

    try {
      const userCredential = await auth().signInWithEmailAndPassword(
        email,
        password,
      );
      const authUser = userCredential.user;

      const docData = await getUserDocument(authUser.uid);
      const lang = docData?.language || 'en';

      // Set language in i18n
      i18n.changeLanguage(lang);

      // Handle RTL layout
      const shouldBeRTL = lang === 'he';
      if (I18nManager.isRTL !== shouldBeRTL) {
        I18nManager.forceRTL(shouldBeRTL);
        I18nManager.allowRTL(shouldBeRTL);
        console.warn(
          `App needs reload to apply ${
            shouldBeRTL ? 'RTL' : 'LTR'
          } layout. Restart manually.`,
        );
      }

      setUser({
        id: authUser.uid,
        email: authUser.email,
        ...docData,
      });

      Alert.alert('Success', 'Logged in successfully!');
    } catch (error) {
      console.log(error);
      Alert.alert('Error', error.message);
    }

    setLoading(false);
  };

  // 🔹 Handle Google Login
  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const {firebaseUser, userDoc} = await loginWithGoogle();
      if (!userDoc) {
        console.log('entered ');
        setUser(null);
        // First time login → redirect to UserDetailsScreen
        navigation.navigate('UserDetails', {
          name: firebaseUser.displayName || '',
          email: firebaseUser.email,
          profileImage: firebaseUser.photoURL,
          isSocial: true, // flag for logic difference
        });
        return;
      }

      const lang = userDoc?.language || 'en';
      i18n.changeLanguage(lang);

      const shouldBeRTL = lang === 'he';
      if (I18nManager.isRTL !== shouldBeRTL) {
        I18nManager.forceRTL(shouldBeRTL);
        I18nManager.allowRTL(shouldBeRTL);
        console.warn(
          `App needs reload to apply ${shouldBeRTL ? 'RTL' : 'LTR'} layout.`,
        );
      }

      // setUser({
      //   id: firebaseUser.uid,
      //   email: firebaseUser.email,
      //   ...userDoc,
      // });

      Alert.alert('Success', 'Logged in successfully!');
    } catch (error) {
      Alert.alert('Error', error.message || 'Google login failed');
    }
    setLoading(false);
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}}
      enableOnAndroid={true}
      extraHeight={100}>
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <View style={styles.iconStyle}>
            <TouchableOpacity onPress={() => nav.goBack()}>
              <AppIcon iconSource={backIcon} color={'black'} size={32} />
            </TouchableOpacity>
          </View>
          <Text style={[generalStyles.title, styles.headerText]}>Login</Text>
        </View>

        {/* Social Login Buttons */}
        <TouchableOpacity
          style={[
            generalStyles.button,
            generalStyles.buttonBlack,
            generalStyles.marginBtmSM,
          ]}>
          <View style={generalStyles.buttonContainer}>
            <AppIcon iconSource={facebookIcon} color="white" social={true} />
            <Text style={[styles.BtnTextFlex, generalStyles.buttonText]}>
              Log in With Facebook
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
            <AppIcon iconSource={googleIcon} color="white" social={true} />
            <Text style={[styles.BtnTextFlex, generalStyles.buttonText]}>
              Log in With Google
            </Text>
          </View>
        </TouchableOpacity>

        {Platform.OS === 'ios' && (
          <TouchableOpacity
            style={[
              generalStyles.button,
              generalStyles.buttonBlack,
              generalStyles.marginBtmSM,
            ]}>
            <View style={generalStyles.buttonContainer}>
              <AppIcon iconSource={appleIcon} color="white" social={true} />
              <Text style={[styles.BtnTextFlex, generalStyles.buttonText]}>
                Log in With Apple
              </Text>
            </View>
          </TouchableOpacity>
        )}
        <View style={[generalStyles.inputContainer, generalStyles.marginTopMD]}>
          <AppIcon iconSource={hashIcon} color={'black'} size={20} />
          <TextInput
            style={generalStyles.textInput}
            placeholder="Enter email address"
            placeholderTextColor="black"
            value={email}
            onChangeText={setEmail}
            returnKeyType="next"
            keyboardType="email-address"
            onSubmitEditing={() => passwordInputRef.current?.focus()}
          />
        </View>

        {/* Password Input */}
        <View style={[generalStyles.inputContainer, generalStyles.marginTopSM]}>
          <AppIcon iconSource={passwordIcon} color={'black'} size={20} />
          <TextInput
            style={generalStyles.textInput}
            placeholder="Enter password"
            placeholderTextColor="black"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            ref={passwordInputRef}
            returnKeyType="done"
            onSubmitEditing={handleLogin}
          />
        </View>

        {/* Login Button */}
        <TouchableOpacity
          style={[
            generalStyles.button,
            generalStyles.buttonMain,
            generalStyles.smallestButton,
            generalStyles.marginBtmLG,
            generalStyles.marginTopMD,
          ]}
          onPress={handleLogin}
          disabled={loading}>
          <Text style={generalStyles.buttonText}>
            {loading ? 'Logging in...' : 'Log in'}
          </Text>
        </TouchableOpacity>

        {/* Forgot Password */}
        <Text
          style={styles.link}
          onPress={() => navigation.navigate('ForgotPassword')}>
          Forgot Password?
        </Text>
      </View>
    </KeyboardAwareScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  link: {
    color: 'black',
    marginTop: 15,
    textAlign: 'center',
  },
  BtnTextFlex: {
    flex: 1,
    marginEnd: 25,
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

export default LoginScreen;
