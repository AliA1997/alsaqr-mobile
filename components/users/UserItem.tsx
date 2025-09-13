import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { UserItemToDisplay } from 'typings.d';
import { FilterKeys, useStore } from '@stores/index';
import { LoginModal } from '@components/common/AuthModal';
import { shortenText } from '@utils/format';
import { MAX_BIO_LENGTH_FEED } from '@utils/constants';
import { AddOrFollowButton } from '../common/IconButtons';

interface Props {
  filterKey?: FilterKeys;
  userItemToDisplay: UserItemToDisplay;
  usersAlreadyFollowedOrAddedIds: string[];
  canAddOrFollow: boolean;
  onModal: boolean;
  onAddOrFollow?: Function;
  loggedInUserId?: string;
  justDisplay?: boolean;
}

function UserItemComponent({
  userItemToDisplay,
  usersAlreadyFollowedOrAddedIds = [],
  filterKey = FilterKeys.Normal,
  onModal,
  onAddOrFollow,
  canAddOrFollow,
  loggedInUserId,
  justDisplay
}: Props) {
  const navigation = useNavigation();
  const { authStore, modalStore } = useStore();
  const { currentSessionUser } = authStore;
  const { showModal, closeModal } = modalStore;

  const userItemInfo = userItemToDisplay.user;
  const [isFollowing, setIsFollowing] = useState<boolean>(false);
  const [isAdded, setIsAdded] = useState<boolean>(false);

  const initiallyBooleanValues = useRef<{
    following: boolean;
    added: boolean;
  }>({
    following: false,
    added: false
  });

  const checkUserIsLoggedInBeforeUpdatingUserItem = async (
    callback: () => Promise<void>
  ) => {
    if (!loggedInUserId) {
      showModal(<LoginModal />);
      return;
    }
    await callback();
  };

  useLayoutEffect(() => {
    if (loggedInUserId) {
      const alreadyFollowedOrAdded = usersAlreadyFollowedOrAddedIds?.some(
        (userById: string) => userById == userItemInfo.id
      ) ?? false;
      
      if (filterKey === FilterKeys.SearchUsers) {
        initiallyBooleanValues.current.added = alreadyFollowedOrAdded;
        setIsAdded(alreadyFollowedOrAdded);
      } else {
        initiallyBooleanValues.current.following = alreadyFollowedOrAdded;
        setIsFollowing(alreadyFollowedOrAdded);
      }
    }
  }, [loggedInUserId, usersAlreadyFollowedOrAddedIds, userItemInfo.id, filterKey]);

  const navigateToUser = () => {
    if (onModal) {
      closeModal();
    }
    // navigation.navigate('UserProfile', { username: userItemInfo.username });
  };

  const onIsAlreadyAdded = async () => {
    const beforeUpdate = isAdded;
    try {
      await checkUserIsLoggedInBeforeUpdatingUserItem(async () => {
        setIsAdded(!isAdded);
        onAddOrFollow?.(userItemToDisplay);
      });
    } catch (error) {
      setIsAdded(beforeUpdate);
      Alert.alert('Error', 'Failed to update');
    }
  };

  const onIsAlreadyFollowing = async () => {
    const beforeUpdate = isFollowing;
    try {
      await checkUserIsLoggedInBeforeUpdatingUserItem(async () => {
        setIsFollowing(!isFollowing);
        await onAddOrFollow?.(userItemToDisplay);
      });
    } catch (error) {
      setIsFollowing(beforeUpdate);
      Alert.alert('Error', 'Failed to update');
    }
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={navigateToUser}
      activeOpacity={0.7}
    >
      {canAddOrFollow && (
        <View style={styles.buttonContainer}>
          <AddOrFollowButton
            title=""
            isAdded={isAdded}
            isFollowing={isFollowing}
            filterKey={filterKey}
            onIsAlreadyAdded={onIsAlreadyAdded}
            onIsAlreadyFollowing={onIsAlreadyFollowing}
          />
        </View>
      )}

      <View style={styles.contentContainer}>
        <View style={styles.userInfoContainer}>
          <Image
            style={styles.avatar}
            source={{ uri: userItemInfo.avatar }}
           />
          <View style={styles.userDetails}>
            <Text style={styles.username}>{userItemInfo.username}</Text>
            <Text style={styles.bio} numberOfLines={2}>
              {shortenText(userItemInfo.bio ?? "", MAX_BIO_LENGTH_FEED)}
            </Text>
            <View style={styles.statsContainer}>
              <Text style={styles.statText}>
                {(userItemToDisplay.following ?? []).length} Following
              </Text>
              <Text style={styles.statText}>
                {(userItemToDisplay.followers ?? []).length} Followers
              </Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#fff',
    minHeight: 100,
  },
  buttonContainer: {
    position: 'absolute',
    right: 16,
    top: 16,
    zIndex: 10,
  },
  contentContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  bio: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
    fontStyle: 'italic',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  statText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
});

export default UserItemComponent;