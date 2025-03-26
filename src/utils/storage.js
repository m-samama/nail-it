import storage from '@react-native-firebase/storage';

/**
 * Upload a file to Firebase Storage.
 * @param {string} path - The path in Firebase Storage.
 * @param {string} uri - The local URI of the file to upload.
 * @returns {Promise<string>} The download URL of the uploaded file.
 */
export const uploadFile = async (path, uri) => {
  try {
    const reference = storage().ref(path);
    await reference.putFile(uri);
    const downloadURL = await reference.getDownloadURL();
    return downloadURL;
  } catch (error) {
    throw new Error('Error uploading file: ' + error.message);
  }
};

export const uploadProfileImage = async (userId, uri) => {
  const filename = uri.split('/').pop();
  const path = `profileImages/${userId}/${filename}`;
  return await uploadFile(path, uri);
};

export const uploadNailDesign = async (designId, uri) => {
  return await uploadFile(`nailDesigns/${designId}.jpg`, uri);
};

export const fetchNailDesigns = async () => {
  try {
    const listRef = storage().ref('nailDesigns/');
    const result = await listRef.listAll();

    const urls = await Promise.all(
      result.items.map(async item => {
        const url = await item.getDownloadURL();
        return {name: item.name, url};
      }),
    );

    return urls;
  } catch (error) {
    throw new Error('Error fetching nail designs: ' + error.message);
  }
};
