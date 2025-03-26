import React, {useState, useContext} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  FlatList,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import {updateUserProfile} from '../utils/firestore';
import {launchImageLibrary} from 'react-native-image-picker';
import AppIcon from '../components/AppIcon';
import cameraIcon from '../assets/icons/camera.png';
import generalStyles from '../assets/styles/generalStyles';
import Header from '../components/Header';
import DropDownPicker from 'react-native-dropdown-picker';
import {COUNTRIES} from '../utils/constants';
import {uploadProfileImage} from '../utils/storage';
import auth from '@react-native-firebase/auth';
const MAX_BIO_LENGTH = 50;

const EditProfileScreen = ({navigation}) => {
  const {user, setUser} = useContext(UserContext);
  const [name, setName] = useState(user.name);
  const [country, setCountry] = useState(user.country || '');
  const [bio, setBio] = useState(user.bio || '');
  const [profileImage, setProfileImage] = useState(user.profileImage || '');
  const [uploading, setUploading] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);

  const [countries, setCountries] = useState(
    COUNTRIES.map(c => ({
      label: c,
      value: c,
    })),
  );

  const handleImagePick = async () => {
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
  };

  const handleBioChange = text => {
    if (text.length <= MAX_BIO_LENGTH) {
      setBio(text);
    }
  };

  const handleSave = async () => {
    let updatedProfileImage = profileImage;

    if (profileImage !== user.profileImage) {
      try {
        setUploading(true);
        updatedProfileImage = await uploadProfileImage(user.uid, profileImage);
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
      bio,
      profileImage: updatedProfileImage,
    };
    console.log('Auth UID:', auth().currentUser?.uid);
    const result = await updateUserProfile(user.uid, updates);
    if (result.success) {
      setUser(prevUser => ({...prevUser, ...updates}));
      Alert.alert('Profile Updated', 'Your changes have been saved.');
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
            {/* 🔥 Profile Image Section */}
            <View style={styles.profileImageContainer}>
              {profileImage ? (
                <Image
                  source={{uri: profileImage}}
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

            {/* 🔥 Name Input */}
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor="black"
            />

            {/* 🔥 Country Selector (Dropdown) */}
            <Text style={styles.label}>Country</Text>
            <View style={styles.dropdownWrapper}>
              <DropDownPicker
                open={countryOpen}
                value={country}
                items={countries}
                setOpen={setCountryOpen}
                setValue={setCountry}
                setItems={setCountries}
                placeholder="Select your country"
                placeholderTextColor="black"
                style={styles.dropdown}
                dropDownContainerStyle={styles.dropdownContainer}
                textStyle={styles.dropdownText}
                closeOnBackPressed={true}
                closeOnBlur={true}
              />
            </View>

            {/* 🔥 Bio Input with Character Counter */}
            <Text style={styles.label}>Bio</Text>
            <View style={styles.textAreaContainer}>
              <TextInput
                style={styles.textArea}
                value={bio}
                onChangeText={handleBioChange}
                placeholder="Write something about yourself..."
                placeholderTextColor="black"
                multiline
              />
              <Text style={styles.charCount}>
                {bio.length}/{MAX_BIO_LENGTH}
              </Text>
            </View>

            {/* 🔥 Save Button */}
            <TouchableOpacity
              style={[
                generalStyles.button,
                generalStyles.buttonBlack,
                generalStyles.marginTopLG,
              ]}
              onPress={handleSave}
              disabled={uploading}>
              <Text style={generalStyles.buttonText}>
                {uploading ? 'Saving...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          </View>
        }
        data={[]} // ✅ FlatList requires data; use empty array for layout purposes
        keyExtractor={() => 'dummy'} // ✅ Prevents warning about missing keys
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
    right: 0,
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
    marginLeft: 30,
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
    right: 10,
    fontSize: 12,
    color: 'gray',
  },
});
