import {useContext, useEffect, useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import {UserContext} from '../context/UserContext';
import generalStyles from '../assets/styles/generalStyles';
import {useNavigationState, useNavigation} from '@react-navigation/native';
import AppIcon from './AppIcon';
import backIcon from '../assets/icons/goBackIcon.png';
import editIcon from '../assets/icons/editIcon.png';
import {useTranslation} from 'react-i18next';
import {getFlexDirection, getTextStyle} from '../utils/locale';
const Header = ({isFollowing, onFollowToggle, previousScreen}) => {
  const {user} = useContext(UserContext);
  const nav = useNavigation();
  const [headerText, setHeaderText] = useState('');
  const [headerStyle, setHeaderStyle] = useState([]); // ✅ Keeping headerStyle as state
  const [headerIcon, setHeaderIcon] = useState(null);
  const {t} = useTranslation();
  const currentScreen = useNavigationState(state => {
    return state?.routes[state?.index]?.name || 'Home';
  });

  useEffect(() => {
    switch (currentScreen) {
      case 'HomeMain':
        setHeaderText(t('Header.inspirations'));
        setHeaderStyle(
          [generalStyles.title, generalStyles.titleHeader],
          getTextStyle(),
        );
        setHeaderIcon(null);
        break;
      case 'SingleDesign':
        setHeaderText(t('Header.inspirations'));
        setHeaderStyle(
          [generalStyles.title, generalStyles.titleHeader],
          getTextStyle(),
        );
        setHeaderIcon(backIcon);
        break;
      case 'Camera':
        setHeaderText(t('Header.inspirations'));
        setHeaderStyle(
          [generalStyles.title, generalStyles.titleHeader],
          getTextStyle(),
        );
        break;
      case 'Saved':
        setHeaderText(t('Header.inspirations'));
        setHeaderStyle([
          generalStyles.title,
          generalStyles.titleHeader,
          getTextStyle(),
        ]);
        break;
      case 'MyProfile':
        setHeaderText(t('Header.lets_explore_your_profile'));
        setHeaderStyle([
          generalStyles.title,
          generalStyles.titleHeader,
          generalStyles.titleHeaderSmall,
          getTextStyle(),
        ]);
        setHeaderIcon(backIcon);
        break;
      case 'EditProfile':
        setHeaderText(t('Header.edit_profile'));
        setHeaderStyle([
          generalStyles.title,
          generalStyles.titleHeader,
          generalStyles.titleHeaderSmall,
          getTextStyle(),
        ]);
        setHeaderIcon(backIcon);
        break;
      case 'UserProfile':
        setHeaderText(t('Header.inspirations'));
        setHeaderStyle([
          generalStyles.title,
          generalStyles.titleHeader,
          generalStyles.titleHeaderSmall,
          getTextStyle(),
        ]);
        setHeaderIcon(backIcon);
        break;
      case 'FollowersList':
        setHeaderText(t('Header.my_nail_art_crew'));
        setHeaderStyle([
          generalStyles.title,
          generalStyles.titleHeader,
          generalStyles.titleHeaderSmall,
          getTextStyle(),
        ]);
        setHeaderIcon(backIcon);
        break;
      case 'MoodboardScreen':
        setHeaderText(t('Header.my_moodboards'));
        setHeaderStyle([
          generalStyles.title,
          generalStyles.titleHeader,
          getTextStyle(),
        ]);
        setHeaderIcon(backIcon);
        break;
      case 'ChatList':
        setHeaderText(t('Header.your_chats'));
        setHeaderStyle([
          generalStyles.title,
          generalStyles.titleHeader,
          getTextStyle(),
        ]);
        setHeaderIcon(null);
        break;
      case 'CreateGroup':
        setHeaderText(t('Header.new_community'));
        setHeaderStyle([
          generalStyles.title,
          generalStyles.titleHeader,
          getTextStyle(),
        ]);
        setHeaderIcon(backIcon);
        break;
      case 'EditGroup':
        setHeaderText(t('Header.edit_community'));
        setHeaderStyle([
          generalStyles.title,
          generalStyles.titleHeader,
          getTextStyle(),
        ]);
        setHeaderIcon(backIcon);
        break;
      case 'NewChat':
        setHeaderText(t('Header.lets_chat'));
        setHeaderStyle([
          generalStyles.title,
          generalStyles.titleHeader,
          getTextStyle(),
        ]);
        setHeaderIcon(backIcon);
        break;
      case 'Calendar':
        setHeaderText(t('Header.nail_appointment'));
        setHeaderStyle([
          generalStyles.title,
          generalStyles.titleHeader,
          getTextStyle(),
        ]);
        setHeaderIcon(backIcon);
        break;
      case 'SingleMoodboard':
        setHeaderText(t('Header.creative_time'));
        setHeaderStyle([
          generalStyles.title,
          generalStyles.titleHeader,
          getTextStyle(),
        ]);
        setHeaderIcon(backIcon);
        break;
      // #C85D7C
      case 'MoodboardScreen':
        setHeaderText(t('Header.my_moodboards'));
        setHeaderStyle([
          generalStyles.title,
          generalStyles.titleHeader,
          getTextStyle(),
        ]);
        setHeaderIcon(backIcon);
        break;
    }
  }, [currentScreen]);
  const handleBack = () => {
    if (
      currentScreen === 'SingleDesign' ||
      currentScreen === 'FollowersList' ||
      currentScreen === 'SingleMoodboard' ||
      currentScreen === 'Calendar' // 👈 Add this line
    ) {
      switch (previousScreen) {
        case 'MyProfile':
          nav.navigate('MyProfile');
          return;
        case 'Saved':
          nav.navigate('Saved');
          return;
        default:
          nav.goBack();
          return;
      }
    } else {
      nav.goBack();
    }
  };
  return (
    <SafeAreaView style={styles.safeContainer}>
      <View style={[styles.container]}>
        <View style={styles.headerContent}>
          {headerIcon && (
            <TouchableOpacity style={styles.iconContainer} onPress={handleBack}>
              <AppIcon iconSource={headerIcon} color={'black'} size={28} />
            </TouchableOpacity>
          )}
          <Text style={[...headerStyle]}>{headerText}</Text>
          {currentScreen === 'MyProfile' && (
            <TouchableOpacity
              style={styles.editIconContainer}
              onPress={() => nav.navigate('EditProfile')}>
              <AppIcon iconSource={editIcon} color={'#040404'} size={24} />
            </TouchableOpacity>
          )}
          {currentScreen === 'UserProfile' && (
            <TouchableOpacity
              style={[
                styles.followContainer,
                generalStyles.button,
                generalStyles.buttonSmall,
                isFollowing
                  ? [generalStyles.buttonFollowing]
                  : [generalStyles.buttonFollow],
              ]}
              onPress={onFollowToggle}>
              <Text style={(generalStyles.buttonTextSM, getTextStyle())}>
                {isFollowing ? t('Header.following') : t('Header.follow')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

export default Header;

const styles = StyleSheet.create({
  safeContainer: {
    backgroundColor: '#fff',
  },
  container: {
    height: 80, // ✅ Keeps the header's space intact
    paddingVertical: 20,
    width: '100%',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', // ✅ Centers the text
    width: '100%',
  },
  iconContainer: {
    position: 'absolute',
    start: 20, // ✅ Aligns back button to the left
  },
  editIconContainer: {
    position: 'absolute',
    end: 20, // ✅ Moves edit button to the far right
  },
  followContainer: {
    position: 'absolute',
    end: 5,
  },
});
