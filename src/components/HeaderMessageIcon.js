// src/components/HeaderMessageIcon.js
import React from 'react';
import {TouchableOpacity, Image, StyleSheet, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';

const HeaderMessageIcon = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.iconWrap}>
      <TouchableOpacity
        onPress={() => navigation.navigate('ChatList')}
        style={styles.iconContainer}>
        <Image
          source={require('../assets/icons/message.png')}
          style={styles.icon}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  icon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
    tintColor: '#616681',
  },

  iconContainer: {color: '#616681'},
  iconWrap: {color: '#616681'},
});

export default HeaderMessageIcon;
