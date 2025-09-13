import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Image, 
  StyleSheet,
  useWindowDimensions 
} from 'react-native';
import { useRouter } from 'expo-router';
import { useColorScheme } from '~/lib/useColorScheme';

interface Props {
  currentSessionUser: {
    id: string;
    username: string;
    avatar?: string;
  } | null;
}

function UserProfileDrawerItem({ currentSessionUser }: Props) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { isDarkColorScheme } = useColorScheme();
  const [isPressed, setIsPressed] = useState(false);
    const fontColor = isDarkColorScheme ? '#c4ceccff' : 'rgb(0, 0, 0)'

  const getEmailUsername = (email: string) => {
    return email ? email.split('@')[0] : '';
  };

  if (!currentSessionUser?.id) return null;

  const isMediumScreen = width >= 768;
  const showText = isMediumScreen || isPressed;

  return (
    <>
      <View style={styles.separator} />
      <TouchableOpacity
        onPress={() => router.push('/(drawer)/profile/index')}
        style={[
          styles.container,
          isPressed && styles.pressed,
          isMediumScreen && styles.containerMd
        ]}
        activeOpacity={0.75}
      >
        <Image
          source={{ uri: currentSessionUser.avatar || '' }}
          style={[
            styles.avatar,
            isMediumScreen && styles.avatarMd
          ]}
          resizeMode="cover"
          alt="Avatar"
        />
        <View style={styles.textContainer}>
            <Text style={{...styles.username, color: fontColor }} numberOfLines={1}>
                {currentSessionUser.username}
            </Text>
            <Text style={{...styles.handle, color: fontColor}} numberOfLines={1}>
                @{getEmailUsername(currentSessionUser.username)}
            </Text>
        </View>
      </TouchableOpacity>
    </>
  );
}

const styles = StyleSheet.create({
  separator: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 8,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 9999,
    paddingHorizontal: 4,
    paddingVertical: 8,
    marginVertical: 4,
    maxWidth: 200,
  },
  containerMd: {
    paddingHorizontal: 16,
    maxWidth: 250,
  },
  pressed: {
    backgroundColor: '#f3f4f6',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarMd: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  textContainer: {
    marginLeft: 8,
    flexDirection: 'column',
  },
  username: {
    fontSize: 14,
    fontWeight: '400',
    color: '#000',
  },
  handle: {
    fontSize: 12,
    fontWeight: '300',
    color: '#6b7280',
    marginTop: 2,
  },
});

export default UserProfileDrawerItem;