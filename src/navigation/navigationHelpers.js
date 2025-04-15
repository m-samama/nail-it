import React from 'react';
import {BackHandler} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {CommonActions} from '@react-navigation/native';

export const resetTabStack = (navigation, tabName, initialRoute = '') => {
  navigation.navigate(tabName);
  setTimeout(() => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{name: tabName, state: {routes: [{name: initialRoute}]}}],
      }),
    );
  }, 10);
};

export const useSmartBack = (navigation, previousScreen) => {
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        switch (previousScreen) {
          case 'Saved':
            navigation.navigate('Saved');
            return true;
          case 'MyProfile':
            navigation.navigate('MyProfile');
            return true;
          case 'UserProfile':
            navigation.goBack(); // already stacked in Home tab
            return true;
          case 'Home':
            navigation.goBack();
            return true;
          default:
            return false;
        }
      };

      const sub = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );
      return () => sub.remove();
    }, [navigation, previousScreen]),
  );
};
