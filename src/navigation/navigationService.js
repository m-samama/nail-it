// src/navigation/navigationService.js
import {createNavigationContainerRef} from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

export function navigateToARScreen() {
  if (navigationRef.isReady()) {
    navigationRef.navigate('Home', {
      screen: 'ARScreen',
    });
  }
}
