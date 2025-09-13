import { View, Image, Text, StyleSheet, StyleProp, ViewStyle, ScrollView } from 'react-native';
import React from 'react';
// Types
interface ProfileImagePreviewProps {
  username: string;
  bgThumbnail?: string;
  avatar?: string;
}

interface User {
  id: string;
  avatar?: string;
  username: string;
}

interface MessagesImagePreviewProps {
  user: User;
  index: number;
}

interface InfoCardContainerProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const ContentContainerWithRef = ({ innerRef, children, classNames, ...otherProps }: React.PropsWithChildren<any>) => {
  return (
    <ScrollView
      ref={innerRef}
      className={`max-w-3xl mx-auto bg-white dark:bg-[#0e1517] shadow-md rounded-lg mt-10 ${classNames && classNames}`} {...otherProps}>
      {children}
    </ScrollView>    
  );
};
// Components
export function ProfileImagePreview({ username, bgThumbnail, avatar }: ProfileImagePreviewProps) {
  return (
    <View 
      style={[
        styles.profileContainer,
        bgThumbnail ? { 
          experimental_backgroundImage: `url(${bgThumbnail})`,
          backgroundColor: 'transparent',
        } : styles.grayBackground
      ]}
    >
      <Image 
        style={styles.profileAvatar}
        source={{ uri: avatar }}
        accessibilityLabel={username}
        resizeMode="cover"
      />
    </View>
  );
}

export function MessagesImagePreview({ user, index }: MessagesImagePreviewProps) {
  const zIndex = index === 0 ? 0 : index === 1 ? 10 : 20;
  const marginLeft = index > 0 ? -16 : 0;

  return (
    <Image
      key={user.id}
      source={{ uri: user.avatar }}
      accessibilityLabel={user.username}
      style={[
        styles.messageAvatar,
        { zIndex, marginLeft }
      ]}
      resizeMode="cover"
    />
  );
}

export function InfoCardContainer({ children, style }: InfoCardContainerProps) {
  return (
    <View style={[styles.infoCard, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  profileContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: 160, // h-[10em] ≈ 160px (1em ≈ 16px)
    position: 'relative',
  },
  grayBackground: {
    backgroundColor: '#F3F4F6', // bg-gray-100
  },
  profileAvatar: {
    height: 80, // h-20 = 80px
    width: 80,  // w-20 = 80px
    borderRadius: 40, // rounded-full
    position: 'absolute',
    bottom: -40, // bottom-10 ≈ 40px
    borderWidth: 2,
    borderColor: 'white',
  },
  messageAvatar: {
    width: 40,  // w-10 = 40px
    height: 40, // h-10 = 40px
    borderRadius: 20, // rounded-full
    borderWidth: 2,
    borderColor: 'white',
    // For dark mode, you might want to use a theme context
  },
  infoCard: {
    position: 'relative',
    flex: 1,
    flexDirection: 'column',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F3F4F6', // border-gray-100
    padding: 20, // p-5 = 20px
    // For hover effects, you might need touchable opacity or pressable
    // Dark mode styles would need to be handled through a theme context
  },
});

// Optional: For hover effects on InfoCardContainer, you might want to use Pressable
export function InfoCardContainerWithHover({ children, style }: InfoCardContainerProps) {
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <View
      style={[styles.infoCard, isHovered && stylesWithHover.infoCardHover, style]}
    >
      {children}
    </View>
  );
}

const stylesWithHover = StyleSheet.create({
  infoCardHover: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    backgroundColor: '#000000', // dark:hover:bg-[#000000]
  },
});