import React, {useState, useContext, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import AppIcon from '../components/AppIcon';
import hashIcon from '../assets/icons/hashtag.png';
import googleIcon from '../assets/icons/google.png';
import appleIcon from '../assets/icons/apple.png';
import instaIcon from '../assets/icons/insta.png';
import passwordIcon from '../assets/icons/password.png';
import {auth} from '../firebase';
import {UserContext} from '../context/UserContext';
import generalStyles from '../assets/styles/generalStyles';
import {getUserDocument} from '../utils/firestore';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {loginWithGoogle} from '../utils/auth'; // ✅ Import Google login function
import {validate as validateEmail} from 'email-validator';
const LoginScreen = ({navigation}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const {setUser} = useContext(UserContext);
  const passwordInputRef = useRef(null);
  const [loading, setLoading] = useState(false);

  // 🔹 Handle Email/Password Login
  const handleLogin = async () => {
    setLoading(true);
    if (!email || !password) {
      Alert.alert('Missing Fields', 'Please enter both email and password.');
      return;
    }

    // if (!validateEmail(email)) {
    //   Alert.alert('Invalid Email', 'Please enter a valid email address.');
    //   return;
    // }

    // if (password.length < 6) {
    //   Alert.alert(
    //     'Weak Password',
    //     'Password must be at least 6 characters long.',
    //   );
    //   return;
    // }

    // const hasLetter = /[A-Za-z]/.test(password);
    // const hasNumber = /[0-9]/.test(password);

    // if (!hasLetter || !hasNumber) {
    //   Alert.alert(
    //     'Invalid Password',
    //     'Password must include both letters and numbers.',
    //   );
    //   return;
    // }

    try {
      // const userCredential = await loginWithEmail(email, password);
      const userCredential = await auth().signInWithEmailAndPassword(
        email,
        password,
      );
      console.log(userCredential);
      const authUser = userCredential.user;
      console.log(authUser);
      const userDocData = await getUserDocument(authUser.uid);
      console.log(userDocData);

      setUser({
        ...authUser,
        ...userDocData,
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
      await loginWithGoogle(setUser, navigation); // ✅ Pass navigation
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
      <View>
        <Text style={[generalStyles.title, generalStyles.marginBtmXL]}>
          Log in
        </Text>

        {/* Email Input */}

        {/* Social Login Buttons */}
        <TouchableOpacity
          style={[
            generalStyles.button,
            generalStyles.buttonBlack,
            generalStyles.marginBtmSM,
          ]}>
          <View style={generalStyles.buttonContainer}>
            <AppIcon iconSource={instaIcon} color="white" social={true} />
            <Text style={[styles.BtnTextFlex, generalStyles.buttonText]}>
              Log in With Instagram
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
});

export default LoginScreen;
