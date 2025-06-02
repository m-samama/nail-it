// src/utils/preloadAssets.js
import {Image} from 'react-native';

const icons = [
  require('../assets/icons/home.png'),
  require('../assets/icons/heart.png'),
  require('../assets/icons/profile.png'),
  require('../assets/icons/plusIcon.png'),
  require('../assets/icons/pause.png'),
  require('../assets/icons/play.png'),
  require('../assets/icons/notification.png'),
  require('../assets/icons/camera.png'),
  require('../assets/icons/logo.png'),
  require('../assets/icons/logotxtblk.png'),
];

export const preloadIcons = () => icons;
