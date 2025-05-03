import {useEffect} from 'react';
import {CommonActions, useNavigation, useRoute} from '@react-navigation/native';

const ProfessionalSchedulerRedirect = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {previousScreen = 'MyProfile'} = route.params || {};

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
                {name: previousScreen},
                {
                  name: 'ProfessionalSchedulerHub',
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

export default ProfessionalSchedulerRedirect;
