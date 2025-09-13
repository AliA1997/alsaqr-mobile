import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Image, 
  StyleSheet,
  Linking,
  Dimensions 
} from 'react-native';
import { ExploreToDisplay } from '~/typings';

interface Props {
  exploreItem: ExploreToDisplay;
}

function ExploreItemComponent({ exploreItem }: Props) {
  const navigateToExploreTopics = () => {
    Linking.openURL(exploreItem.url);
  };

  const windowWidth = Dimensions.get('window').width;
  const itemWidth = windowWidth * 0.8;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { 
          width: itemWidth,
          maxWidth: itemWidth,
          height: 200
        }
      ]}
      onPress={navigateToExploreTopics}
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: exploreItem.urlToImage }}
          style={styles.image}
          resizeMode="cover"
          alt={exploreItem.url}
        />
      </View>
      
      {/* Gradient overlay for better text readability */}
      <View style={styles.gradientOverlay} />
      
      {/* Text container */}
      <View style={styles.textContainer}>
        <Text 
          style={styles.title}
          numberOfLines={2}
        >
          {exploreItem.title}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e5e7eb',
    marginRight: 4,
    maxHeight: 384,
    cursor: 'pointer',
    borderRadius: 8,
    overflow: 'hidden',
    // Dark mode styles would need to be handled with a theme context
  },
  imageContainer: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    // Linear gradient would typically use a library like react-native-linear-gradient
    // This is a simplified version using opacity
  },
  textContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  title: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    lineHeight: 20,
    // For hover underline effect, you might want to use a state or press handler
  },
});

export default ExploreItemComponent;