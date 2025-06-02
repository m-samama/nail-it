import React, {useState, useContext, useCallback, useMemo} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  FlatList,
  I18nManager,
} from 'react-native';
import RNRestart from 'react-native-restart';
import {UserContext} from '../context/UserContext';
import {updateUserProfile} from '../utils/firestore';
import {launchImageLibrary} from 'react-native-image-picker';
import AppIcon from '../components/AppIcon';
import cameraIcon from '../assets/icons/camera.png';
import generalStyles from '../assets/styles/generalStyles';
import Header from '../components/Header';
import DropDownPicker from 'react-native-dropdown-picker';
import {COUNTRIES, LANGUAGES} from '../utils/constants';
import {uploadProfileImage} from '../utils/storage';
import {useTranslation} from 'react-i18next';
import i18n from '../i18n/i18n';
import {getTextStyle} from '../utils/locale';
const MAX_BIO_LENGTH = 50;
const EditProfileScreen = ({navigation}) => {
  const {user, setUser} = useContext(UserContext);
  const [name, setName] = useState(user.name);
  const {t} = useTranslation();
  const [country, setCountry] = useState(user.country || '');
  const [bio, setBio] = useState(user.bio || '');
  const [profileImage, setProfileImage] = useState(user.profileImage || '');
  const [uploading, setUploading] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const [lang, setLang] = useState(user.language || '');

  const countries = useMemo(
    () => COUNTRIES.map(c => ({label: c, value: c})),
    [],
  );
  const langs = useMemo(
    () =>
      LANGUAGES.map(langObj => {
        const [value, label] = Object.entries(langObj)[0];
        return {value, label};
      }),
    [],
  );
  const handleImagePick = useCallback(async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 1,
      selectionLimit: 1,
    });

    if (result.didCancel) return;

    if (result.assets && result.assets.length > 0) {
      setProfileImage(result.assets[0].uri);
    } else {
      Alert.alert('Error', 'Image selection failed');
    }
  }, []);
  console.log(t('EditProfile.save_changes'));
  const handleBioChange = text => {
    if (text.length <= MAX_BIO_LENGTH) setBio(text);
  };

  const handleSave = async () => {
    let updatedProfileImage = profileImage;

    if (profileImage !== user.profileImage) {
      try {
        setUploading(true);
        updatedProfileImage = await uploadProfileImage(user.id, profileImage);
        if (!updatedProfileImage) {
          Alert.alert('Upload Failed', 'Profile image update failed');
          return;
        }
      } catch (error) {
        console.error('Image upload error:', error);
        Alert.alert('Upload Failed', 'Something went wrong uploading image');
        return;
      } finally {
        setUploading(false);
      }
    }

    const updates = {
      name,
      country,
      // language: lang,
      bio,
      profileImage: updatedProfileImage,
    };

    // const languageChanged = lang !== user.language;

    const result = await updateUserProfile(user.id, updates);
    if (result.success) {
      setUser(prevUser => ({...prevUser, ...updates}));

      // if (languageChanged) {
      //   await i18n.changeLanguage(lang); // 🧠 Do this FIRST

      //   const isRTL = lang === 'he';
      //   if (I18nManager.isRTL !== isRTL) {
      //     I18nManager.allowRTL(isRTL);
      //     I18nManager.forceRTL(isRTL);
      //   }

      //   // 🧨 Full restart of the JS bundle and layout
      //   setTimeout(() => {
      //     RNRestart.Restart();
      //   }, 100);
      // }

      Alert.alert(
        t('EditProfile.profile_updated'),
        t('EditProfile.your_changes_have_been_saved'),
      );
      navigation.goBack();
    } else {
      Alert.alert('Error', result.message || 'Failed to update profile.');
    }
  };

  return (
    <View style={styles.container}>
      <Header />
      <FlatList
        ListHeaderComponent={
          <View style={styles.listContainer}>
            <View style={styles.profileImageContainer}>
              {profileImage ? (
                <Image
                  source={{uri: profileImage, cache: 'force-cache'}}
                  style={styles.profileImage}
                />
              ) : (
                <View style={styles.placeholderAvatar} />
              )}
              <TouchableOpacity
                style={styles.cameraIcon}
                onPress={handleImagePick}>
                <AppIcon iconSource={cameraIcon} color="black" size={20} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.label, getTextStyle()]}>Name</Text>
            <TextInput
              style={[styles.input, getTextStyle()]}
              value={name}
              onChangeText={setName}
              placeholder={t('EditProfile.enter_your_name')}
              placeholderTextColor="black"
            />

            <Text style={[styles.label]}>Country</Text>
            <View style={styles.dropdownWrapper}>
              <DropDownPicker
                open={countryOpen}
                value={country}
                items={countries}
                setOpen={setCountryOpen}
                setValue={setCountry}
                setItems={() => {}}
                placeholder={t('EditProfile.select_your_country')}
                placeholderTextColor="black"
                style={styles.dropdown}
                dropDownContainerStyle={styles.dropdownContainer}
                textStyle={[styles.dropdownText, getTextStyle()]}
                closeOnBackPressed={true}
                closeOnBlur={true}
              />
            </View>
            {/* <Text style={[styles.label, getTextStyle()]}>Language</Text>
            <View style={styles.dropdownWrapper}>
              <DropDownPicker
                open={langOpen}
                value={lang}
                items={langs}
                setOpen={setLangOpen}
                setValue={setLang}
                setItems={() => {}}
                placeholder={t('EditProfile.select_your_language')}
                style={styles.dropdown}
                placeholderTextColor="black"
                dropDownContainerStyle={styles.dropdownContainer}
                textStyle={[styles.dropdownText, getTextStyle()]}
                closeOnBackPressed={true}
                closeOnBlur={true}
              />
            </View> */}
            <Text style={[styles.label, getTextStyle()]}>Bio</Text>
            <View style={styles.textAreaContainer}>
              <TextInput
                style={[styles.textArea, getTextStyle()]}
                value={bio}
                onChangeText={handleBioChange}
                placeholder={t('EditProfile.write_something_about_yourself')}
                placeholderTextColor="black"
                multiline
              />
              <Text style={[styles.charCount, getTextStyle()]}>
                {bio.length}/{MAX_BIO_LENGTH}
              </Text>
            </View>
            <TouchableOpacity
              style={[
                generalStyles.button,
                generalStyles.buttonBlack,
                generalStyles.marginTopLG,
              ]}
              onPress={handleSave}
              disabled={uploading}>
              <Text style={[generalStyles.buttonText, getTextStyle()]}>
                {uploading
                  ? t('EditProfile.saving')
                  : t('EditProfile.save_changes')}
              </Text>
            </TouchableOpacity>
          </View>
        }
        data={[]}
        keyExtractor={() => 'dummy'}
      />
    </View>
  );
};

export default EditProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  listContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#ddd',
  },
  placeholderAvatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#ccc',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    end: 0,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },
  label: {
    alignSelf: 'flex-start',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    marginStart: 30,
  },
  input: {
    width: '85%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 15,
  },
  dropdownWrapper: {
    width: '85%',
    alignSelf: 'center',
    marginBottom: 15,
  },
  dropdown: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
  },
  dropdownContainer: {
    width: '100%',
    alignSelf: 'center',
    borderColor: '#ccc',
    borderRadius: 8,
  },
  textAreaContainer: {
    position: 'relative',
    width: '85%',
  },
  textArea: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    fontSize: 16,
    height: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    position: 'absolute',
    bottom: 5,
    end: 10,
    fontSize: 12,
    color: 'gray',
  },
});
