import {Image, StyleSheet} from 'react-native';

const AppIcon = ({
  iconSource,
  color,
  social = false,
  size = null,
  designIcon = false,
  saved = false,
}) => {
  return (
    <Image
      source={iconSource}
      style={[
        styles.icon,
        {tintColor: color},
        size && {width: size, height: size},
        social && {marginStart: 15},
        designIcon && {opacity: 0.8},
      ]}
      resizeMode="contain"
    />
  );
};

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
