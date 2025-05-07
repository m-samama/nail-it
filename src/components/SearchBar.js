import React, {useState} from 'react';
import {
  View,
  TextInput,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';

const SearchBar = ({onUserSelect}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = async text => {
    const searchText = text.trim();
    setQuery(text);

    if (!searchText) {
      setResults([]);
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
    } catch (err) {
      console.error('Search error:', err);
      setResults([]);
    }
  };

  return (
    <View style={styles.wrapper}>
      <TextInput
        placeholder="Search For User"
        value={query}
        onChangeText={handleSearch}
        style={styles.input}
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
              onUserSelect(item.id);
            }}>
            <Image
              source={{
                uri: item.profileImage || 'https://via.placeholder.com/50',
              }}
              style={styles.avatar}
            />
            <View>
              <Text style={styles.nameText}>{item.name}</Text>
              <Text style={styles.typeText}>
                {item.type === 'professional' ? 'Pro Account' : 'Personal'}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          query.trim().length > 0 ? (
            <Text style={styles.noResults}>No users found.</Text>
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
    marginRight: 12,
    backgroundColor: '#ccc',
  },
  nameText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#222',
  },
  typeText: {
    fontSize: 13,
    color: 'gray',
  },
  noResults: {
    textAlign: 'center',
    color: '#999',
    paddingTop: 12,
  },
});

export default SearchBar;
