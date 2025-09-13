import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { UserItemToDisplay } from 'typings.d';
import { FilterKeys, useStore } from '@stores/index';
import { shortenText } from '@utils/format';
import { MAX_BIO_LENGTH_FEED } from '@utils/constants';
import { observer } from 'mobx-react-lite';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';

interface Props {
  userItemToDisplay: UserItemToDisplay;
  filterKey: FilterKeys;
  entityInvitedToId: string;
  childEntityInviteToId?: string;
}

function UserInviteItemComponent({
  userItemToDisplay,
  filterKey,
  entityInvitedToId,
  childEntityInviteToId
}: Props) {
  const navigation = useNavigation();
  const { communityFeedStore, communityDiscussionFeedStore, modalStore } = useStore();
  const userItemInfo = userItemToDisplay.user;
  const { closeModal } = modalStore;
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [decisionMade, setDecisionMade] = useState<"accept" | "deny" | undefined>(undefined);

  const acceptInvite = useCallback(async () => {
    setDecisionMade("accept");
    setSubmitting(true);

    try {
      if (filterKey === FilterKeys.CommunityDiscussion) {
        await communityDiscussionFeedStore.acceptRequestToJoinPrivateCommunityDiscussion(
          entityInvitedToId,
          childEntityInviteToId!,
          userItemToDisplay.user.id,
          { accept: true }
        );
      } else {
        await communityFeedStore.acceptRequestToJoinPrivateCommunity(
          entityInvitedToId,
          userItemToDisplay.user.id,
          { accept: true }
        );
      }
      closeModal();
    } catch (error) {
      Alert.alert('Error', 'Failed to accept invitation');
    } finally {
      setSubmitting(false);
      setDecisionMade(undefined);
    }
  }, [filterKey, userItemToDisplay.user, entityInvitedToId, childEntityInviteToId]);

  const denyInvite = useCallback(async () => {
    setDecisionMade("deny");
    setSubmitting(true);

    try {
      if (filterKey === FilterKeys.CommunityDiscussion) {
        await communityDiscussionFeedStore.acceptRequestToJoinPrivateCommunityDiscussion(
          entityInvitedToId,
          childEntityInviteToId!,
          userItemToDisplay.user.id,
          { deny: true }
        );
      } else {
        await communityFeedStore.acceptRequestToJoinPrivateCommunity(
          entityInvitedToId,
          userItemToDisplay.user.id,
          { deny: true }
        );
      }
      closeModal();
    } catch (error) {
      Alert.alert('Error', 'Failed to deny invitation');
    } finally {
      setSubmitting(false);
      setDecisionMade(undefined);
    }
  }, [filterKey, userItemToDisplay.user, entityInvitedToId, childEntityInviteToId]);

  const navigateToUser = () => {
    // navigation.navigate('UserProfile', { username: userItemInfo.username });
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity onPress={navigateToUser} style={styles.userInfo}>
          <Image
            source={{ uri: userItemInfo.avatar }}
            style={styles.avatar}
          />
          <View style={styles.userDetails}>
            <Text style={styles.username}>{userItemInfo.username}</Text>
            <Text style={styles.bio} numberOfLines={2}>
              {shortenText(userItemInfo.bio ?? "", MAX_BIO_LENGTH_FEED)}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.acceptButton, submitting && styles.disabledButton]}
            onPress={acceptInvite}
            disabled={submitting}
          >
            {decisionMade === "accept" ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <>
                <Text style={styles.buttonText}>Accept</Text>
                <Ionicons name="checkmark" size={20} color="white" />
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.denyButton, submitting && styles.disabledButton]}
            onPress={denyInvite}
            disabled={submitting}
          >
            {decisionMade === "deny" ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <>
                <Text style={styles.buttonText}>Deny</Text>
                <MaterialIcons name="close" size={20} color="white" />
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    padding: 16,
    backgroundColor: '#fff',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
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
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  acceptButton: {
    backgroundColor: '#4CAF50', // Success green
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    minWidth: 80,
    justifyContent: 'center',
  },
  denyButton: {
    backgroundColor: '#F44336', // Danger red
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    minWidth: 80,
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default observer(UserInviteItemComponent);