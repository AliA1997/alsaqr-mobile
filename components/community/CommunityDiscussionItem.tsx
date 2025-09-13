import React, { useMemo, useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions,
  ScrollView 
} from 'react-native';
import { useStore } from '@stores/index';
import { CommunityDiscussionToDisplay } from 'models/community';
import { RelationshipType } from 'typings.d';
import { observer } from 'mobx-react-lite';
import { ButtonLoader } from '@components/common/CustomLoader';

interface Props {
  communityDiscussionToDisplay: CommunityDiscussionToDisplay;
}

const CommunityDiscussionItemComponent = observer(({
  communityDiscussionToDisplay,
}: Props) => {
  const { authStore, modalStore, communityDiscussionFeedStore } = useStore();
  const { currentSessionUser } = authStore;
  const { showModal } = modalStore;
  const {
    joinPublicCommunityDiscussion,
    unjoinPublicCommunityDiscussion,
    requestToJoinPrivateCommunityDiscussion,
  } = communityDiscussionFeedStore;

  const communityDiscussionInfo = communityDiscussionToDisplay.communityDiscussion;

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [currentRelationshipType, setCurrentRelationshipType] = useState<RelationshipType>(
    communityDiscussionToDisplay.relationshipType
  );
  const [joined, setJoined] = useState<boolean>(false);

  const communityDiscussionUsers = useMemo(() => {
    const iUsers = communityDiscussionToDisplay.invitedUsers ?? [];
    const jUsers = communityDiscussionToDisplay.joinedUsers ?? [];
    return [...iUsers, ...jUsers];
  }, [
    communityDiscussionToDisplay.invitedUsers,
    communityDiscussionToDisplay.joinedUsers
  ]);

  const navigateToCommunityDiscussion = () => {
    // navigation.navigate('CommunityDiscussion', { 
    //   communityId: communityDiscussionInfo.communityId,
    //   discussionId: communityDiscussionInfo.id 
    // });
  };

  const hasToRequestPermissionToJoin = useMemo(() => {
    return (communityDiscussionInfo.isPrivate && currentRelationshipType === RelationshipType.None);
  }, [currentRelationshipType, communityDiscussionToDisplay.relationshipType]);

  const hasToJoin = useMemo(() => currentRelationshipType === RelationshipType.None, [currentRelationshipType]);
  const requestedInvite = useMemo(() => currentRelationshipType === RelationshipType.InviteRequested, [currentRelationshipType]);
  const canUnJoin = useMemo(() => currentRelationshipType === RelationshipType.Joined || joined, [currentRelationshipType, joined]);

  const getTagColor = (type: RelationshipType) => {
    switch (type) {
      case RelationshipType.Founder: return '#FFD700';
      case RelationshipType.Invited: return '#4CAF50';
      case RelationshipType.Joined: return '#007AFF';
      case RelationshipType.InviteRequested: return '#6c757d';
      default: return '#6c757d';
    }
  };

  const getPrivacyColor = (isPrivate: boolean) => {
    return isPrivate ? '#DC3545' : '#17A2B8';
  };

  const handleAction = async () => {
    setSubmitting(true);
    try {
      if (hasToRequestPermissionToJoin) {
        await requestToJoinPrivateCommunityDiscussion(
          communityDiscussionInfo.communityId, 
          communityDiscussionInfo.id
        );
        setCurrentRelationshipType(RelationshipType.InviteRequested);
      } else if (canUnJoin) {
        await unjoinPublicCommunityDiscussion(
          communityDiscussionInfo.communityId, 
          communityDiscussionInfo.id
        );
        setCurrentRelationshipType(RelationshipType.None);
        setJoined(false);
      } else {
        await joinPublicCommunityDiscussion(
          communityDiscussionInfo.communityId, 
          communityDiscussionInfo.id
        );
        setCurrentRelationshipType(RelationshipType.Joined);
        setJoined(true);
      }
    } catch (error) {
      console.error('Action failed:', error);
    }
    setSubmitting(false);
  };

  const getActionText = () => {
    if (canUnJoin) return 'Leave';
    if (hasToRequestPermissionToJoin) return 'Request to Join';
    return 'Join';
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.card}
        onPress={navigateToCommunityDiscussion}
        activeOpacity={0.8}
      >
        <View style={styles.content}>
          <TouchableOpacity 
            style={styles.header}
            onPress={navigateToCommunityDiscussion}
            activeOpacity={0.7}
          >
            <View style={styles.infoContainer}>
              <Text style={styles.name} numberOfLines={1}>
                {communityDiscussionInfo.name}
              </Text>
              <Text style={styles.userCount}>
                {communityDiscussionUsers.length} Users
              </Text>
            </View>
            
            <View style={styles.usersContainer}>
              {/* Replace with your user avatar component */}
              {/* {communityDiscussionUsers.slice(0, 3).map((user, index) => (
                <UserAvatar key={index} user={user} index={index} />
              ))} */}
            </View>
          </TouchableOpacity>

          <View style={styles.tagsContainer}>
            <View style={[
              styles.tag, 
              { backgroundColor: getTagColor(currentRelationshipType) }
            ]}>
              <Text style={styles.tagText}>
                {requestedInvite ? 'PENDING REQUEST TO JOIN' : currentRelationshipType}
              </Text>
            </View>
            
            <View style={[
              styles.tag, 
              { backgroundColor: getPrivacyColor(communityDiscussionInfo.isPrivate) }
            ]}>
              <Text style={styles.tagText}>
                {communityDiscussionInfo.isPrivate ? 'Private' : 'Public'}
              </Text>
            </View>
          </View>

          {(hasToJoin || canUnJoin) && (
            <View style={styles.actionContainer}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  canUnJoin && styles.leaveButton
                ]}
                onPress={handleAction}
                disabled={submitting}
              >
                {submitting ? (
                  <ButtonLoader />
                ) : (
                  <Text style={[
                    styles.actionText,
                    canUnJoin && styles.leaveText
                  ]}>
                    {getActionText()}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    borderRadius: 50,
    padding: 20,
    height: 160,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  userCount: {
    fontSize: 14,
    color: '#6b7280',
  },
  usersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#fff',
  },
  actionContainer: {
    alignItems: 'center',
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    minWidth: 80,
    alignItems: 'center',
  },
  leaveButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#DC3545',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
  },
  leaveText: {
    color: '#DC3545',
  },
});

export default CommunityDiscussionItemComponent;