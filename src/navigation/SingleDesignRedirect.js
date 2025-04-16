import React, {useEffect} from 'react';
import {useNavigation, useRoute} from '@react-navigation/native';
import {View} from 'react-native';

const SingleDesignRedirect = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const {design, previousScreen} = route.params || {};

  useEffect(() => {
    const timeout = setTimeout(() => {
      navigation.navigate('SingleDesign', {design, previousScreen});
    }, 10); // short delay to prevent iOS blank screen

    return () => clearTimeout(timeout);
  }, []);

  return <View style={{flex: 1, backgroundColor: '#fff'}} />;
};

export default SingleDesignRedirect;
