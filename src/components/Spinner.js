import { View, ActivityIndicator, StyleSheet } from 'react-native';

const Spinner = ({ size = 'large', color = '#C85D7C' }) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={color} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
});

export default Spinner;
