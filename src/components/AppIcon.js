import {Image, StyleSheet} from 'react-native';
import React, {useMemo} from 'react';

const AppIcon = React.memo(
  ({
    iconSource,
    color = '#000',
    size = 24,
    social = false,
    designIcon = false,
  }) => {
    const iconStyle = useMemo(
      () => ({
        width: size,
        height: size,
        resizeMode: 'contain',
        tintColor: color,
        ...(social && {marginStart: 15}),
        ...(designIcon && {opacity: 0.8}),
      }),
      [size, color, social, designIcon],
    );

    return <Image source={iconSource} style={iconStyle} />;
  },
);

export default AppIcon;

const styles = StyleSheet.create({
  icon: {
    height: 24,
    width: 24,
    resizeMode: 'contain',
  },
});

// roundedIconWrapper: {
//   backgroundColor: '#FF6B9F',
//   borderRadius: 32,
//   padding: 10,
//   shadowColor: '#FF6B9F',
//   shadowOffset: {width: 0, height: 2},
//   shadowOpacity: 0.3,
//   shadowRadius: 4,
//   elevation: 4, // Android
//   marginRight: 4,
// },
