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
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import {useTranslation} from 'react-i18next';
import {getFlexDirection, getTextStyle} from '../utils/locale';
const SearchBar = ({onUserSelect, onNoResults}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [noResults, setNoResults] = useState(false);
  const {t} = useTranslation();
  const handleSearch = async text => {
    const searchText = text.trim();
    setQuery(text);

    if (!searchText) {
      setResults([]);
      setNoResults(false);
      if (onNoResults) onNoResults(false);
      return;
    }

    try {
      const snapshot = await firestore()
        .collection('users')
        .where('name', '>=', searchText)
        .where('name', '<=', searchText + '\uf8ff')
        .get();

      const matches = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      setResults(matches);
      const isEmpty = matches.length === 0;
      setNoResults(isEmpty);
      if (onNoResults) onNoResults(isEmpty);
    } catch (err) {
      console.error('Search error:', err);
      setResults([]);
      setNoResults(true);
      if (onNoResults) onNoResults(true);
    }
  };

  return (
    <View style={styles.wrapper}>
      <TextInput
        placeholder={t('SearchBar.search_for_user')}
        value={query}
        onChangeText={handleSearch}
        style={[styles.input, getTextStyle()]}
        placeholderTextColor="#999"
      />

      <FlatList
        data={results}
        keyExtractor={(item, index) => item.id || index.toString()}
        renderItem={({item}) => (
          <TouchableOpacity
            style={styles.resultItem}
            onPress={() => {
              setQuery('');
              setResults([]);
              if (onNoResults) onNoResults(false);
              onUserSelect(item.id);
            }}>
            <Image
              source={{
                uri: item.profileImage || 'https://via.placeholder.com/50',
              }}
              style={styles.avatar}
            />
            <View>
              <Text style={[styles.nameText, getTextStyle()]}>{item.name}</Text>
              <Text style={[styles.typeText, getTextStyle()]}>
                {item.type === 'professional' ? 'Pro Account' : 'Personal'}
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
                onPress={
                  () => Linking.openURL('https://yourapp.com/invite') // Replace this URL
                }>
                {t('SearchBar.invite_them_to_the_app')}
              </Text>
            </Text>
          ) : null
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 20,
    marginTop: 12,
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#C85D7C',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: 'white',
    color: '#333',
    fontSize: 16,
    marginBottom: 8,
  },
  resultItem: {
    flexDirection: getFlexDirection('row'),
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
});

export default SearchBar;
