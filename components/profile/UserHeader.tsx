import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Modal,
  Dimensions,
  Pressable,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { observer } from 'mobx-react-lite';

interface UserHeaderProps {
  currentSession: any;
  profileInfo: any;
  refreshProfileInfo: () => Promise<void>;
  numberOfPosts: number;
  followerCount: number;
  followingCount: number;
  onMessagePress?: () => void;
  onFollowPress?: () => void;
  onAddToListPress?: () => void;
  loadingFollow?: boolean;
}

const UserHeader: React.FC<UserHeaderProps> = observer(({
  currentSession,
  profileInfo,
  refreshProfileInfo,
  numberOfPosts,
  followerCount,
  followingCount,
  onMessagePress,
  onFollowPress,
  onAddToListPress,
  loadingFollow = false
}) => {
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const windowWidth = Dimensions.get('window').width;

  const profileIsLoggedInUser = profileInfo.user.username === (currentSession?.user?.username ?? "");
  const isFollowingUser = currentSession?.user?.followingUsers?.some((fU: any) => fU.id === profileInfo.user.id) ?? false;

  const handleDropdownToggle = useCallback(() => {
    setIsDropdownOpen(!isDropdownOpen);
  }, [isDropdownOpen]);

  const formatJoinDate = (dateString: string) => {
    const date = new Date(dateString);
    return `Joined ${date.toLocaleDateString()}`;
  };

  return (
    <View style={styles.container}>
      {/* Header with Back Button */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.username}>{profileInfo.user.username}</Text>
          <Text style={styles.postCount}>{numberOfPosts} Tweets</Text>
        </View>
      </View>

      <View style={styles.separator} />

      {/* Banner Image */}
      <Image
        source={{ uri: profileInfo.user.bgThumbnail || 'https://picsum.photos/400/200' }}
        style={styles.banner}
        resizeMode="cover"
      />

      {/* Profile Content */}
      <View style={styles.profileContent}>
        {/* Avatar and Action Buttons */}
        <View style={styles.avatarSection}>
          <Image
            source={{ uri: profileInfo.user.avatar }}
            style={styles.avatar}
            resizeMode="cover"
          />
          
          <View style={styles.actionButtons}>
            {profileIsLoggedInUser ? (
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => router.push('/profileSettings')}
              >
                <Text style={styles.editButtonText}>Edit Profile</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={onMessagePress}
                >
                  <Text style={styles.icon}>✉️</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={handleDropdownToggle}
                >
                  <Text style={styles.icon}>⋯</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.followButton, isFollowingUser && styles.unfollowButton]}
                  onPress={onFollowPress}
                  disabled={loadingFollow}
                >
                  {loadingFollow ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.followButtonText}>
                      {isFollowingUser ? 'Unfollow' : 'Follow'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Dropdown Menu */}
        {isDropdownOpen && (
          <View style={styles.dropdown}>
            <TouchableOpacity
              style={styles.dropdownItem}
              onPress={onAddToListPress}
            >
              <Text style={styles.dropdownIcon}>➕</Text>
              <Text style={styles.dropdownText}>Add to List</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* User Info */}
        <View style={styles.userInfo}>
          <Text style={styles.displayName}>{profileInfo.user.username}</Text>
          <Text style={styles.handle}>@{profileInfo.user.username}</Text>
          
          {profileInfo.user.bio && (
            <Text style={styles.bio}>{profileInfo.user.bio}</Text>
          )}

          <View style={styles.joinDate}>
            <Text style={styles.calendarIcon}>📅</Text>
            <Text style={styles.joinDateText}>
              {formatJoinDate(profileInfo.user.createdAt)}
            </Text>
          </View>

          {/* Follow Stats */}
          <View style={styles.followStats}>
            <TouchableOpacity style={styles.statItem}>
              <Text style={styles.statNumber}>{followingCount}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </TouchableOpacity>
            
            <View style={styles.statSeparator} />
            
            <TouchableOpacity style={styles.statItem}>
              <Text style={styles.statNumber}>{followerCount}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.separator} />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  backButton: {
    marginRight: 12,
  },
  backIcon: {
    fontSize: 24,
    color: '#000',
  },
  headerTextContainer: {
    flex: 1,
  },
  username: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  postCount: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  separator: {
    height: 1,
    backgroundColor: '#e1e8ed',
  },
  banner: {
    width: '100%',
    height: 200,
  },
  profileContent: {
    padding: 16,
  },
  avatarSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: -80,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#fff',
    backgroundColor: '#ddd',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editButton: {
    borderWidth: 1,
    borderColor: '#1d9bf0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  editButtonText: {
    color: '#1d9bf0',
    fontWeight: 'bold',
  },
  iconButton: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#cfd9de',
  },
  icon: {
    fontSize: 16,
  },
  followButton: {
    backgroundColor: '#1d9bf0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  unfollowButton: {
    backgroundColor: '#000',
    borderWidth: 1,
    borderColor: '#cfd9de',
  },
  followButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  dropdown: {
    position: 'absolute',
    top: 50,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e1e8ed',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 1000,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
  },
  dropdownIcon: {
    fontSize: 16,
  },
  dropdownText: {
    fontSize: 14,
    color: '#000',
  },
  userInfo: {
    marginTop: 16,
  },
  displayName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  handle: {
    fontSize: 16,
    color: '#657786',
    marginTop: 2,
  },
  bio: {
    fontSize: 16,
    color: '#000',
    marginTop: 12,
    lineHeight: 20,
  },
  joinDate: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 4,
  },
  calendarIcon: {
    fontSize: 14,
  },
  joinDateText: {
    fontSize: 14,
    color: '#657786',
  },
  followStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  statLabel: {
    fontSize: 14,
    color: '#657786',
  },
  statSeparator: {
    width: 1,
    height: 16,
    backgroundColor: '#e1e8ed',
  },
});

export default UserHeader;