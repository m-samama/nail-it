import React, {useState} from 'react';
import {
  View,
  TextInput,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Linking,
  Platform,
  I18nManager,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import {useTranslation} from 'react-i18next';
import {getTextStyle} from '../utils/locale';
import AppIcon from './AppIcon';
import glassIcon from '../assets/icons/search.png';
const SearchBar = ({
  mode = 'user',
  onUserSelect,
  onSearch,
  onClear,
  onNoResults,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [noResults, setNoResults] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const {t} = useTranslation();

  const handleSearch = () => {
    const searchText = query.trim().toLowerCase().replace(/\s+/g, '');
    if (!searchText) return;

    if (mode === 'tag') {
      // setQuery('');
      onSearch?.(searchText);
      setHasSearched(true);
    }
  };

  const handleLiveUserSearch = async text => {
    const searchText = text.trim().toLowerCase().replace(/\s+/g, '');
    setQuery(text);
    setHasSearched(false);

    if (!searchText) {
      setResults([]);
      setNoResults(false);
      onNoResults?.(false);
      return;
    }

    try {
      setHasSearched(true);
      const snapshot = await firestore()
        .collection('users')
        .where('userName', '>=', searchText)
        .where('userName', '<=', searchText + '\uf8ff')
        .get();

      const matches = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      setResults(matches);
      const isEmpty = matches.length === 0;
      setNoResults(isEmpty);
      onNoResults?.(isEmpty);
    } catch (err) {
      console.error('User search error:', err);
      setResults([]);
      setNoResults(true);
      onNoResults?.(true);
    }
  };

  const handleSelect = item => {
    setQuery('');
    setResults([]);
    onNoResults?.(false);
    if (mode === 'user') {
      onUserSelect?.(item.id);
    }
  };

  const handleBack = () => {
    setQuery('');
    setResults([]);
    setNoResults(false);
    setHasSearched(false);
    onClear?.();
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.inputWrapper}>
        <View style={styles.tagIcon}>
          <TouchableOpacity onPress={handleSearch} style={styles.searchIcon}>
            <AppIcon iconSource={glassIcon} size={20} color={'#999'} />
          </TouchableOpacity>
        </View>
        <TextInput
          value={query}
          placeholder={
            mode === 'user'
              ? t('SearchBar.search_for_user')
              : t('SearchBar.search_for_tag')
          }
          onChangeText={text => {
            setQuery(text);
            if (!text.trim()) handleBack();
            if (mode === 'user') handleLiveUserSearch(text);
          }}
          onSubmitEditing={mode === 'tag' ? handleSearch : undefined}
          style={[styles.input, getTextStyle()]}
          placeholderTextColor="#999"
          returnKeyType="search"
        />
        {hasSearched && (
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Text style={{fontSize: 18, color: '#C85D7C'}}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {mode === 'user' && (
        <FlatList
          data={results}
          keyExtractor={(item, index) => item.id || index.toString()}
          renderItem={({item}) => (
            <TouchableOpacity
              style={styles.resultItem}
              onPress={() => handleSelect(item)}>
              <Image
                source={{
                  uri: item.profileImage || 'https://via.placeholder.com/50',
                }}
                style={styles.avatar}
              />
              <View>
                <Text style={[styles.nameText, getTextStyle()]}>
                  {item.name}
                </Text>
                <Text style={[styles.userHandle, getTextStyle()]}>
                  @{item.userName}
                </Text>
              </View>
            </TouchableOpacity>
          )}
          ListFooterComponent={
            noResults && query.trim().length > 0 ? (
              <Text style={[styles.inviteText, getTextStyle()]}>
                {t('SearchBar.cant_find_this_user')}{' '}
                <Text
                  style={[styles.inviteLink, getTextStyle()]}
                  onPress={() => Linking.openURL('https://yourapp.com/invite')}>
                  {t('SearchBar.invite_them_to_the_app')}
                </Text>
              </Text>
            ) : null
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 20,
    marginTop: 12,
    marginBottom: 16,
  },
  inputWrapper: {
    flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
    textAlign: I18nManager.isRTL ? 'right' : 'left',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C85D7C',
    borderRadius: 12,
    backgroundColor: 'white',
    paddingHorizontal: 10,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 6,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  searchIcon: {
    marginEnd: 8,
  },
  backButton: {
    marginEnd: 8,
    textAlign: 'start',
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#FADBDD',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginEnd: 12,
    backgroundColor: '#ccc',
  },
  nameText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#222',
    marginEnd: 12,
  },
  typeText: {
    fontSize: 13,
    color: 'gray',
  },
  inviteText: {
    marginTop: 20,
    textAlign: 'center',
    color: '#666',
  },
  inviteLink: {
    color: '#f06292',
    fontWeight: 'bold',
  },
  noResultsText: {
    marginTop: 20,
    fontSize: 16,
    textAlign: 'center',
    color: '#999',
  },
  tagIcon: {},
  userHandle: {
    fontSize: 13,
    color: '#888',
  },
});

export default SearchBar;
