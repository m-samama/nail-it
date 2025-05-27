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
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';

const FollowersListScreen = ({route, navigation}) => {
  const {user: loggedInUser, setUser} = useContext(UserContext);
  const {t} = useTranslation();
  const {mode = 'followers', targetUserId = loggedInUser.id} = route.params;
  const isOwnProfile = targetUserId === loggedInUser.id;
  const [listData, setListData] = useState([]);
  const fetchData = useCallback(async () => {
    try {
      const profileUser = await getUserById(targetUserId);
      const ids =
        mode === 'followers'
          ? profileUser.nailCrewFollowers || []
          : mode === 'following'
          ? profileUser.nailCrewFollowing || []
          : [];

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
      } else {
        const users = await Promise.all(ids.map(id => getUserById(id)));
        setListData(
          users.map(u => ({
            ...u,
            isFollowing: loggedInUser.nailCrewFollowing.includes(u.id),
          })),
        );
      }
    } catch (error) {
      console.error('🔥 Error fetching list data:', error);
    }
  }, [loggedInUser, targetUserId, mode]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleFollowToggle = async targetId => {
    if (!isOwnProfile) return;

    try {
      const isFollowing = loggedInUser.nailCrewFollowing.includes(targetId);

      if (isFollowing) {
        await unfollowUser(loggedInUser.id, targetId);
      } else {
        await followUser(loggedInUser.id, targetId);
      }

      setListData(prev =>
        prev.map(f =>
          f.id === targetId ? {...f, isFollowing: !f.isFollowing} : f,
        ),
      );

      setUser(prev => ({
        ...prev,
        nailCrewFollowing: isFollowing
          ? prev.nailCrewFollowing.filter(id => id !== targetId)
          : [...prev.nailCrewFollowing, targetId],
      }));
    } catch (error) {
      console.error('🔥 Error toggling follow:', error);
    }
  };

  const renderItem = useCallback(
    ({item}) => {
      if (mode === 'groups') {
        return (
          <TouchableOpacity
            style={styles.groupCard}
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
            <Text style={[styles.groupName, getTextStyle()]}>
              {item.groupName}
            </Text>
          </TouchableOpacity>
        );
      }

      return (
        <View style={styles.followerCard}>
          <TouchableOpacity
            style={styles.userInfoContainer}
            onPress={() => {
              if (item.id === loggedInUser.id) {
                console.log(item.id);
                console.log(loggedInUser.id);
                navigation.navigate('MyProfile', {screen: 'Profile'});
              } else {
                navigation.navigate('UserProfile', {
                  userId: item.id,
                  userData: item,
                });
              }
            }}>
            <Image
              source={{
                uri:
                  item.profileImage ||
                  'https://via.placeholder.com/50x50?text=User',
              }}
              style={styles.followerAvatar}
            />
            <Text style={[styles.groupName, getTextStyle()]}>{item.name}</Text>
          </TouchableOpacity>

          {isOwnProfile && (
            <TouchableOpacity
              style={[generalStyles.button, generalStyles.buttonFollow]}
              onPress={() => handleFollowToggle(item.id)}>
              <Text style={[{color: '#fff'}, getTextStyle()]}>
                {item.isFollowing
                  ? t('Followerslist.unfollow')
                  : t('Followerslist.follow')}
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity>
            <AppIcon iconSource={dots} color={'black'} size={20} />
          </TouchableOpacity>
        </View>
      );
    },
    [isOwnProfile, loggedInUser.nailCrewFollowing, t],
  );

  return (
    <View style={styles.container}>
      <Header />
      <FlatList
        data={listData}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        ListEmptyComponent={
          <View style={{alignItems: 'center', marginTop: 40}}>
            <Text style={getTextStyle()}>
              {t('Followerslist.no_type_found', {
                type: t('following', {ns: 'types'}),
              })}
            </Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 20,
    gap: 10,
  },
  groupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingStart: 15,
    // paddingEnd: 30,
    width: '100%',
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  followerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ddd',
  },
  followerName: {
    fontSize: 18,
    fontWeight: '300',
    marginStart: 12,
    flexShrink: 1,
  },
  groupName: {
    fontSize: 18,
    fontWeight: '300',
    paddingStart: 30,
  },
});
