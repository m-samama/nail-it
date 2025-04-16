import React, {useCallback, useRef} from 'react';
import {BackHandler} from 'react-native';
import {useFocusEffect, CommonActions} from '@react-navigation/native';
import {useNavigation, useRoute} from '@react-navigation/native';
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

export const useSmartBack = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const previousScreen = route?.params?.previousScreen;
  const didHandleBack = useRef(false);

  const handleSmartBack = useCallback(() => {
    if (didHandleBack.current) return true;
    didHandleBack.current = true;

    switch (previousScreen) {
      case 'Saved':
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{name: 'Saved'}],
          }),
        );
        return true;
      case 'MyProfile':
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{name: 'MyProfile'}],
          }),
        );
        return true;
      default:
        return false;
    }
  }, [navigation, previousScreen]);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        return handleSmartBack();
      };

      const backSub = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );
      const gestureSub = navigation.addListener('beforeRemove', e => {
        if (didHandleBack.current) return;

        if (previousScreen === 'Saved' || previousScreen === 'MyProfile') {
          e.preventDefault();
          handleSmartBack();
        }
      });

      return () => {
        didHandleBack.current = false;
        backSub.remove();
        gestureSub();
      };
    }, [handleSmartBack]),
  );
};
