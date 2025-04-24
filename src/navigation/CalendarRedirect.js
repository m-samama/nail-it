import {useEffect} from 'react';
import {CommonActions, useNavigation, useRoute} from '@react-navigation/native';

const CalendarRedirect = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {previousScreen} = route.params || {};

  useEffect(() => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'Home',
            state: {
              index: 1,
              routes: [
                {name: previousScreen || 'MyProfile'},
                {
                  name: 'Calendar',
                  params: {previousScreen},
                },
              ],
            },
          },
        ],
      }),
    );
  }, [navigation, previousScreen]);

  return null;
};

export default CalendarRedirect;
