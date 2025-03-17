import {View, Text, StyleSheet, Button, TouchableOpacity} from 'react-native';
import Header from '../components/Header';
const NotificationScreen = ({navigation}) => {
  return (
    <View style={styles.container}>
      <Header />
      <Text>Notification Screen</Text>
      <TouchableOpacity
        onPress={() => navigation.navigate('Home', {screen: 'ARScreen'})}>
        <Text>Go To AR</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // marginTop: 120,
  },
});

export default NotificationScreen;
