import React, {useContext, useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import {getUserById, followUser, unfollowUser} from '../utils/firestore';
import {UserContext} from '../context/UserContext';
import Header from '../components/Header';
import generalStyles from '../assets/styles/generalStyles';
import AppIcon from '../components/AppIcon';
import dots from '../assets/icons/3dots.png';
import {useSmartBack} from '../navigation/navigationHelpers';
import {useTranslation} from 'react-i18next';
import {getFlexDirection} from '../utils/locale';
const FollowersListScreen = ({route, navigation}) => {
  const {user: loggedInUser, setUser} = useContext(UserContext);
  const {t} = useTranslation();
  const {
    mode = 'followers',
    targetUserId = loggedInUser.uid,
    previousScreen,
  } = route.params;
  const isOwnProfile = targetUserId === loggedInUser.uid;
  const [listData, setListData] = useState([]);
  useSmartBack();

  const fetchData = useCallback(async () => {
    try {
      const profileUser = await getUserById(targetUserId);

      if (mode === 'followers') {
        const ids = profileUser.nailCrewFollowers || [];
        const users = await Promise.all(ids.map(id => getUserById(id)));
        setListData(
          users.map(u => ({
            ...u,
            isFollowing: loggedInUser.nailCrewFollowing.includes(u.id),
          })),
        );
      }

      if (mode === 'following') {
        const ids = profileUser.nailCrewFollowing || [];
        const users = await Promise.all(ids.map(id => getUserById(id)));
        setListData(
          users.map(u => ({
            ...u,
            isFollowing: loggedInUser.nailCrewFollowing.includes(u.id),
          })),
        );
      }

      if (mode === 'groups') {
        const snapshot = await firestore()
          .collection('chats')
          .where('isGroup', '==', true)
          .where('members', 'array-contains', targetUserId)
          .get();

        const groups = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));

        setListData(groups);
      }
    } catch (error) {
      console.error('Error fetching list data:', error);
    }
  }, [loggedInUser, targetUserId, mode]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleFollowToggle = async targetUserIdToFollow => {
    if (!isOwnProfile) return;

    try {
      const isCurrentlyFollowing =
        loggedInUser.nailCrewFollowing.includes(targetUserIdToFollow);

      if (isCurrentlyFollowing) {
        await unfollowUser(loggedInUser.uid, targetUserIdToFollow);
      } else {
        await followUser(loggedInUser.uid, targetUserIdToFollow);
      }

      setListData(prev =>
        prev.map(f =>
          f.id === targetUserIdToFollow
            ? {...f, isFollowing: !f.isFollowing}
            : f,
        ),
      );

      setUser(prev => ({
        ...prev,
        nailCrewFollowing: isCurrentlyFollowing
          ? prev.nailCrewFollowing.filter(id => id !== targetUserIdToFollow)
          : [...prev.nailCrewFollowing, targetUserIdToFollow],
      }));
    } catch (error) {
      console.error('Error following/unfollowing user:', error);
    }
  };

  const renderItem = ({item}) => {
    if (mode === 'groups') {
      return (
        <TouchableOpacity
          style={styles.followerCard}
          onPress={() =>
            navigation.navigate('ChatRoom', {
              chatId: item.id,
              chatName: item.groupName,
            })
          }>
          <Image
            source={{
              uri:
                item.groupImage ||
                'https://via.placeholder.com/50x50?text=Group',
            }}
            style={styles.followerAvatar}
          />
          <Text style={styles.followerName}>{item.groupName}</Text>
        </TouchableOpacity>
      );
    }

    return (
      <View style={styles.followerCard}>
        <TouchableOpacity
          onPress={() => navigation.navigate('UserProfile', {userId: item.id})}>
          {item.profileImage ? (
            <Image
              source={{uri: item.profileImage}}
              style={styles.followerAvatar}
            />
          ) : (
            <View style={styles.followerAvatar}></View>
          )}
        </TouchableOpacity>
        <Text style={styles.followerName}>{item.name}</Text>
        {isOwnProfile && (
          <TouchableOpacity
            style={[
              generalStyles.button,
              item.isFollowing,
              generalStyles.buttonFollow,
            ]}
            onPress={() => handleFollowToggle(item.id)}>
            <Text style={{color: '#fff'}}>
              {item.isFollowing ? 'Unfollow' : 'Follow'}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity>
          <AppIcon iconSource={dots} color={'black'} size={20} />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header previousScreen={previousScreen} />
      <FlatList
        data={listData}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={{alignItems: 'center', marginTop: 40}}>
            <Text>No {mode} found.</Text>
          </View>
        }
      />
    </View>
  );
};

export default FollowersListScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  followerCard: {
    flexDirection: getFlexDirection('row'),
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  followerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginEnd: 10,
    backgroundColor: '#ddd',
  },
  followerName: {
    fontSize: 18,
    fontWeight: '300',
    flex: 1,
    marginStart: 10,
  },
});
