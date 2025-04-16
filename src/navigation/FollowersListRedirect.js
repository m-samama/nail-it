import React, {useEffect} from 'react';
import {useNavigation, useRoute, CommonActions} from '@react-navigation/native';

const FollowersListRedirect = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {mode, previousScreen = 'MyProfile'} = route.params;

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
                  name: 'FollowersList',
                  params: {mode, previousScreen},
                },
              ],
            },
          },
        ],
      }),
    );
  }, []);

  return null;
};

export default FollowersListRedirect;
