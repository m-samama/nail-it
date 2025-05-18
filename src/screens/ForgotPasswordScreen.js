import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import {sendPasswordResetEmail} from 'firebase/auth';
import {auth} from '../firebase';
import generalStyles from '../assets/styles/generalStyles';
import AppIcon from '../components/AppIcon';
import hashIcon from '../assets/icons/hashtag.png';
import forgotPass from '../assets/images/forgotPass.png';
import backIcon from '../assets/icons/backIcon.png';
import {useNavigation} from '@react-navigation/native';
const ForgotPasswordScreen = ({navigation}) => {
  const [email, setEmail] = useState('');
  const nav = useNavigation();
  const handlePasswordReset = async () => {
    try {
      if (!email) {
        Alert.alert('Error', 'Please enter a valid email address.');
        return;
      }
      await sendPasswordResetEmail(auth, email);
      Alert.alert(
        'Success',
        'Password reset email sent. Please check your inbox.',
      );
      navigation.navigate('Login');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={20}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          <View style={styles.topContainer}>
            <Image
              source={forgotPass}
              resizeMode="cover"
              style={styles.image}
            />
          </View>
          <View style={styles.bottomContainer}>
            <View style={styles.headerContainer}>
              <View style={styles.iconStyle}>
                <TouchableOpacity onPress={() => nav.goBack()}>
                  <AppIcon iconSource={backIcon} color={'black'} size={36} />
                </TouchableOpacity>
              </View>
              <Text style={[generalStyles.title, styles.headerText]}>
                Forgot Password?
              </Text>
            </View>
            <View style={generalStyles.inputContainer}>
              <AppIcon iconSource={hashIcon} color={'black'} size={20} />
              <TextInput
                placeholder="Enter email address"
                placeholderTextColor="black"
                value={email}
                onChangeText={setEmail}
                style={generalStyles.textInput}
              />
            </View>
            <TouchableOpacity
              style={[
                generalStyles.button,
                generalStyles.buttonMain,
                generalStyles.smallerButton,
                generalStyles.marginTopSM,
              ]}
              onPress={handlePasswordReset}>
              <Text style={generalStyles.buttonText}>Send Code</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
  },

  topContainer: {
    flex: 0.6,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  bottomContainer: {
    flex: 0.4,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 70,
    alignItems: 'center',
    textAlign: 'center',
  },
  iconStyle: {},
});

export default ForgotPasswordScreen;
