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
import backIcon from '../assets/icons/backIcon.png';
import {auth} from '../firebase';
import {UserContext} from '../context/UserContext';
import generalStyles from '../assets/styles/generalStyles';
import {getUserDocument} from '../utils/firestore';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {loginWithGoogle} from '../utils/auth';
import i18n from '../i18n/i18n';
import {useNavigation} from '@react-navigation/native';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const passwordInputRef = useRef(null);

  const {setUser, setOnboardingParams, setAuthState} = useContext(UserContext);
  const nav = useNavigation();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing Fields', 'Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const userCredential = await auth().signInWithEmailAndPassword(
        email,
        password,
      );
      const authUser = userCredential.user;
      const docData = await getUserDocument(authUser.uid);

      if (!docData || !docData.userName || !docData.country) {
        setOnboardingParams({
          name: authUser.displayName || '',
          email: authUser.email,
          profileImage: authUser.photoURL || '',
          isSocial: false,
          uid: authUser.uid,
          password,
        });

        setAuthState('incomplete');
        return;
      }

      const lang = docData.language || 'en';
      i18n.changeLanguage(lang);
      const shouldBeRTL = lang === 'he';
      if (I18nManager.isRTL !== shouldBeRTL) {
        I18nManager.allowRTL(shouldBeRTL);
        I18nManager.forceRTL(shouldBeRTL);
      }

      setUser({id: authUser.uid, email: authUser.email, ...docData});
      setAuthState('authenticated');
      return;
    } catch (err) {
      console.error('❌ Login error:', err);
      Alert.alert('Login Failed', err.message || 'Please try again.');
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
      return;
    } catch (error) {
      console.error('❌ Google login error:', error);
      Alert.alert('Google Login Failed', error.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}}
      enableOnAndroid={true}
      extraHeight={100}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.iconStyle}>
            <TouchableOpacity onPress={() => nav.goBack()}>
              <AppIcon iconSource={backIcon} color={'black'} size={32} />
            </TouchableOpacity>
          </View>
          <Text style={[generalStyles.title, styles.headerText]}>Login</Text>
        </View>

        {/* Social Logins */}
        <TouchableOpacity
          style={[
            generalStyles.button,
            generalStyles.buttonBlack,
            generalStyles.marginBtmSM,
          ]}>
          <View style={generalStyles.buttonContainer}>
            <AppIcon iconSource={facebookIcon} color="white" social />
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
            <AppIcon iconSource={googleIcon} color="white" social />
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
            ]}
            disabled>
            <View style={generalStyles.buttonContainer}>
              <AppIcon iconSource={appleIcon} color="white" social />
              <Text style={[styles.BtnTextFlex, generalStyles.buttonText]}>
                Log in With Apple
              </Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Email Login */}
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

        <Text
          style={styles.link}
          onPress={() => nav.navigate('ForgotPassword')}>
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
  },
  headerText: {
    marginEnd: 10,
  },
  iconStyle: {
    position: 'absolute',
    start: 0,
    bottom: 0,
  },
});

export default LoginScreen;
