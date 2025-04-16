import React, {useEffect} from 'react';
import {CommonActions, useNavigation, useRoute} from '@react-navigation/native';

const RedirectScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const {
    targetTab = 'Home',
    targetScreen,
    targetParams = {},
  } = route.params || {};

  useEffect(() => {
    if (targetScreen) {
      navigation.dispatch(
        CommonActions.reset({
          index: 1,
          routes: [
            {name: targetTab},
            {
              name: targetScreen,
              params: targetParams,
            },
          ],
        }),
      );
    }
  }, [navigation, targetTab, targetScreen, targetParams]);

  return null;
};

export default RedirectScreen;
