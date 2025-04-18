import React, {useState} from 'react';
import {Image, View, StyleSheet} from 'react-native';
import Spinner from './Spinner';

const CachedImage = ({source, style, resizeMode = 'cover'}) => {
  const [loading, setLoading] = useState(true);
  const uri = typeof source === 'string' ? source : source?.uri;

  return (
    <View style={[style, styles.wrapper]}>
      <Image
        source={{uri}}
        style={style}
        resizeMode={resizeMode}
        onLoadEnd={() => setLoading(false)}
      />
      {loading && (
        <View style={[StyleSheet.absoluteFill, styles.spinnerOverlay]}>
          <Spinner size="small" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  spinnerOverlay: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 10,
  },
});

export default CachedImage;
