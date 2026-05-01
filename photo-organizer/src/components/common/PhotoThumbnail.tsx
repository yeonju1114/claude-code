import React from 'react';
import { TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { Photo } from '../../types/photo';

const { width } = Dimensions.get('window');
const COLUMNS = 3;
const GAP = 2;
const CELL_SIZE = (width - GAP * (COLUMNS + 1)) / COLUMNS;

interface Props {
  photo: Photo;
  onPress: (photo: Photo) => void;
}

export default function PhotoThumbnail({ photo, onPress }: Props) {
  return (
    <TouchableOpacity onPress={() => onPress(photo)} style={styles.container}>
      <Image
        source={{ uri: photo.uri }}
        style={styles.image}
        contentFit="cover"
        transition={150}
        cachePolicy="memory-disk"
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    margin: GAP / 2,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
