import React, {
  Suspense,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
// import TimeAgo from 'react-timeago-native'; // You'll need a React Native alternative

import { RelationshipType, type CommunityToDisplay } from 'typings.d';
import { useStore } from '@stores/index';
import { TagOrLabel } from '@components/common/Titles';
// import { PlusCircleIcon } from 'react-native-heroicons/outline'; // You'll need to install appropriate icons

interface Props {
  community: CommunityToDisplay;
}

function CommunityItemComponent({ community }: Props) {
  const { authStore, communityFeedStore } = useStore();
  const { currentSessionUser } = authStore;
  const {
    setNavigateCommunity,
    loadingJoinCommunity,
    joinPublicCommunity,
    unjoinPublicCommunity,
    requestToJoinPrivateCommunity,
  } = communityFeedStore;

  const initiallyBooleanValues = useRef<{
    joined: boolean;
  }>({
    joined: false,
  });

  const communityInfo = community.community;
  const userId = useMemo(() => currentSessionUser?.id ?? '', [currentSessionUser]);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [currentRelationshipType, setCurrentRelationshipType] = useState<RelationshipType>(
    community.relationshipType
  );
  const [joined, setJoined] = useState<boolean>(false);

  const navigateToCommunity = () => {
    setNavigateCommunity(community);
    // navigation.navigate('Community', { communityId: communityInfo.id });
  };

  const hasToRequestPermissionToJoin = useMemo(() => {
    return community.community.isPrivate && currentRelationshipType === RelationshipType.None;
  }, [community.relationshipType, currentRelationshipType]);

  const hasToJoin = useMemo(() => currentRelationshipType === RelationshipType.None, [
    community.relationshipType,
    currentRelationshipType,
  ]);
  const requestedInvite = useMemo(() => currentRelationshipType === RelationshipType.InviteRequested, [
    community.relationshipType,
    currentRelationshipType,
  ]);
  const canUnJoin = useMemo(
    () => currentRelationshipType === RelationshipType.Joined || joined,
    [community.relationshipType, currentRelationshipType, joined]
  );

  const windowWidth = Dimensions.get('window').width;

  return (
    <View
      style={[
        styles.container,
        {
          width: windowWidth < 768 ? '100%' : windowWidth < 1024 ? '48%' : '30%',
        },
      ]}
    >
      <View style={styles.innerContainer}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.communityInfo}
            onPress={navigateToCommunity}
            activeOpacity={0.7}
          >
            <Image
              source={{ uri: communityInfo.avatar }}
              style={styles.avatar}
              resizeMode="cover"
            />
            <Text style={styles.communityName} numberOfLines={1}>
              {communityInfo.name}
            </Text>
          </TouchableOpacity>

          {/* {communityInfo.createdAt && (
            <TimeAgo
              style={styles.timeAgo}
              date={convertDateToDisplay(communityInfo.createdAt)}
            />
          )} */}
        </View>

        <TagOrLabel
          color={
            currentRelationshipType === RelationshipType.Founder
              ? 'gold'
              : currentRelationshipType === RelationshipType.Invited
              ? 'success'
              : currentRelationshipType === RelationshipType.Joined
              ? 'primary'
              : currentRelationshipType === RelationshipType.InviteRequested
              ? 'secondary'
              : 'neutral'
          }
          size="sm"
          style={styles.relationshipTag}
        >
          {requestedInvite ? 'PENDING REQUEST TO JOIN' : currentRelationshipType}
        </TagOrLabel>

        <TagOrLabel
          color={community.community.isPrivate ? 'danger' : 'info'}
          size="sm"
          style={styles.privacyTag}
        >
          {community.community.isPrivate ? 'Private' : 'Public'}
        </TagOrLabel>
      </View>

      {(hasToJoin || canUnJoin) && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            disabled={submitting}
            onPress={async () => {
              setSubmitting(true);
              if (hasToRequestPermissionToJoin) {
                await requestToJoinPrivateCommunity(community.community.id);
                setCurrentRelationshipType(RelationshipType.InviteRequested);
              } else if (canUnJoin) {
                await unjoinPublicCommunity(community.community.id);
                setCurrentRelationshipType(RelationshipType.None);
                setJoined(false);
              } else {
                await joinPublicCommunity(community.community.id);
                setCurrentRelationshipType(RelationshipType.Joined);
                setJoined(true);
              }
              setSubmitting(false);
            }}
            style={styles.button}
            activeOpacity={0.7}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#0000ff" />
            ) : (
              <View style={styles.buttonContent}>
                <Text
                  style={[
                    styles.buttonText,
                    canUnJoin ? styles.leaveText : styles.joinText,
                  ]}
                >
                  {canUnJoin
                    ? 'Leave'
                    : hasToRequestPermissionToJoin
                    ? 'Request to Join'
                    : 'Join'}
                </Text>
                {/* {!canUnJoin && (
                  <PlusCircleIcon size={20} color="#0000ff" style={styles.icon} />
                )} */}
              </View>
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f3f4f6',
    padding: 20,
    borderRadius: 50,
    height: 120,
    marginVertical: 5,
    backgroundColor: '#ffffff',
    // For dark mode, you might want to use React Native's Appearance API
  },
  innerContainer: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    height: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  communityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  communityName: {
    fontSize: 14,
    marginLeft: 8,
    fontWeight: '500',
  },
  timeAgo: {
    fontSize: 12,
    color: '#6b7280',
  },
  relationshipTag: {
    marginTop: -16,
    minWidth: 48,
    maxWidth: 200,
    alignSelf: 'flex-end',
  },
  privacyTag: {
    marginTop: 8,
    minWidth: 48,
    maxWidth: 200,
    alignSelf: 'flex-end',
  },
  buttonContainer: {
    position: 'absolute',
    top: 72,
    left: 64,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  button: {
    paddingHorizontal: 0,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    minWidth: 64,
    maxWidth: 192,
  },
  leaveText: {
    color: '#ef4444',
  },
  joinText: {
    color: '#0000ff',
  },
  icon: {
    marginLeft: 4,
  },
});

export default CommunityItemComponent;