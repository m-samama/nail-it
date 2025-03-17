import {storage} from '../firebase';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  listAll,
} from 'firebase/storage';

/**
 * Upload a file to Firebase Storage.
 * @param {string} path - The path in Firebase Storage.
 * @param {Blob | File} file - The file object to upload.
 * @returns {Promise<string>} The download URL of the uploaded file.
 */
export const uploadFile = async (path, file) => {
  try {
    const storageRef = ref(storage, path);
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        snapshot => {
          const progress =
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          console.log(`Upload is ${progress}% done`);
        },
        error => reject(new Error('Error uploading file: ' + error.message)),
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadURL);
        },
      );
    });
  } catch (error) {
    throw new Error('Error uploading file: ' + error.message);
  }
};

/**
 * Upload a user's profile image.
 * @param {string} userId - The user ID.
 * @param {Blob | File} file - The profile image file.
 * @returns {Promise<string>} The download URL of the uploaded profile image.
 */
export const uploadProfileImage = async (userId, file) => {
  return await uploadFile(`profileImages/${userId}`, file);
};
/**
 * Upload a nail design image to Firebase Storage.
 * @param {string} designId - Unique design ID.
 * @param {Blob | File} file - The nail design image file.
 * @returns {Promise<string>} The download URL of the uploaded design.
 */
export const uploadNailDesign = async (designId, file) => {
  return await uploadFile(`nailDesigns/${designId}`, file);
};
/**
 * Fetch all nail designs from Firebase Storage.
 * @returns {Promise<Array>} List of nail design download URLs.
 */
export const fetchNailDesigns = async () => {
  try {
    const designsRef = ref(storage, 'nailDesigns/');
    const fileList = await listAll(designsRef);

    // Get download URLs for all designs
    const urls = await Promise.all(
      fileList.items.map(async fileRef => {
        const url = await getDownloadURL(fileRef);
        return {name: fileRef.name, url};
      }),
    );

    return urls;
  } catch (error) {
    throw new Error('Error fetching nail designs: ' + error.message);
  }
};
