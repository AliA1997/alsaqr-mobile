import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import Animated, { 
  useAnimatedStyle, 
  withTiming, 
  useSharedValue,
  interpolate,
  Extrapolate 
} from 'react-native-reanimated';
import { CommonUpsertBoxTypes, PostToDisplay, User, UserItemToDisplay } from 'typings.d';
import UserItemComponent from '@components/users/UserItem';
import { FilterKeys } from '@stores/index';
import { ProfileImagePreview } from './Containers';
import PostComponent from '@components/posts/Post';
import { NoRecordsTitle } from './Titles';

interface Section {
  jsx: React.ReactNode;
  title: string;
}

interface Props {
  sections: Section[];
  type: CommonUpsertBoxTypes;
  hideTitle?: boolean;
  previewInfo?: {
    avatar: string;
    bgThumbnail: string;
    username: string;
  };
}

interface ReviewNewCommunityProps {
  name: string;
  avatarOrImage: string;
  visibility: any;
  tags: string[];
  type: CommonUpsertBoxTypes;
}

interface ReviewUsersAddedProps {
  usersAdded: UserItemToDisplay[];
}

interface ReviewPostsAddedProps {
  postsAdded: PostToDisplay[];
}

export const ReviewUsersAdded = ({ usersAdded }: ReviewUsersAddedProps) => {
  const usersAddedByIds = useMemo(() => usersAdded.map(u => u.user.id), [usersAdded]);
  
  return (
    <View style={styles.sectionContainer}>
      {usersAdded && usersAdded.length ? (
        usersAdded.map((u: UserItemToDisplay, uIdx: number) => (
          <UserItemComponent
            key={u.user.id ?? uIdx}
            userItemToDisplay={u}
            filterKey={FilterKeys.SearchUsers}
            usersAlreadyFollowedOrAddedIds={usersAddedByIds}
            canAddOrFollow={false}
            onModal={true}
          />
        ))
      ) : (
        <NoRecordsTitle>No Users Added</NoRecordsTitle>
      )}
    </View>
  );
};

export const ReviewPostsAdded = ({ postsAdded }: ReviewPostsAddedProps) => {
  const postsAddedByIds = useMemo(() => postsAdded.map(p => p.post.id), [postsAdded]);
  
  return (
    <View style={styles.sectionContainer}>
      {postsAdded && postsAdded.length ? (
        postsAdded.map((postToDisplay: PostToDisplay, postIdx: number) => (
          <PostComponent
            filterKey={FilterKeys.SearchPosts}
            key={postToDisplay.post.id ?? postIdx}
            postToDisplay={postToDisplay}
          />
        ))
      ) : (
        <NoRecordsTitle>No Posts Added</NoRecordsTitle>
      )}
    </View>
  );
};

export const ReviewUpsertListOrCommunity = ({
  name,
  avatarOrImage,
  visibility,
  tags,
  type
}: ReviewNewCommunityProps) => (
  <View style={styles.sectionContainer}>
    {!(type === CommonUpsertBoxTypes.CommunityDiscussion || type === CommonUpsertBoxTypes.UpdateCommunity) && (
      <View style={styles.row}>
        <Text style={styles.label}>
          {type === CommonUpsertBoxTypes.Community ? 'Community Avatar' : 'List Banner Image'}:
        </Text>
        <Image
          source={{ uri: avatarOrImage }}
          style={styles.avatarImage}
        />
      </View>
    )}

    <View style={styles.row}>
      <Text style={styles.label}>
        {type === CommonUpsertBoxTypes.Community 
          ? 'Community Name' 
          : type === CommonUpsertBoxTypes.CommunityDiscussion
          ? 'Discussion Name'
          : 'List Name'}:
      </Text>
      <Text style={styles.value}>{name}</Text>
    </View>

    {(type === CommonUpsertBoxTypes.Community || type === CommonUpsertBoxTypes.UpdateCommunity) && (
      <View style={styles.row}>
        <Text style={styles.label}>Visibility:</Text>
        <Text style={styles.value}>{visibility === 'private' ? 'Private' : 'Public'}</Text>
      </View>
    )}

    <View style={styles.row}>
      <Text style={styles.label}>Hashtags:</Text>
      <View style={styles.tagsContainer}>
        {tags && tags.length ? (
          tags.map((t, tIdx) => (
            <Text key={tIdx} style={styles.tag}>
              {t}
            </Text>
          ))
        ) : null}
      </View>
    </View>
  </View>
);

interface ReviewUserPersonalInfoProps {
  avatar: string;
  bgThumbnail: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date | undefined;
}

interface ReviewUserHobbiesAndOtherInfoProps {
  countryOfOrigin: string;
  hobbies: string[];
  maritalStatus: string;
  religion: string;
}

export const ReviewUserPersonalInfo = ({
  username,
  email,
  firstName,
  lastName,
  dateOfBirth
}: ReviewUserPersonalInfoProps) => (
  <View style={styles.sectionContainer}>
    <View style={styles.row}>
      <Text style={styles.label}>Username:</Text>
      <Text style={styles.value}>@{username}</Text>
    </View>
    
    <View style={styles.row}>
      <Text style={styles.label}>Name:</Text>
      <Text style={styles.value}>{firstName.trim()} {lastName.trim()}</Text>
    </View>

    <View style={styles.row}>
      <Text style={styles.label}>Email:</Text>
      <Text style={styles.value}>{email}</Text>
    </View>
    
    <View style={styles.row}>
      <Text style={styles.label}>Date of Birth:</Text>
      <Text style={styles.value}>
        {dateOfBirth ? new Intl.DateTimeFormat("en-US").format(dateOfBirth) : ''}
      </Text>
    </View>
  </View>
);

export const ReviewUserHobbiesAndOtherInfo = ({
  countryOfOrigin,
  hobbies,
  maritalStatus,
  religion
}: ReviewUserHobbiesAndOtherInfoProps) => (
  <View style={styles.sectionContainer}>
    <View style={styles.row}>
      <Text style={styles.label}>Country of Origin:</Text>
      <Text style={styles.value}>{countryOfOrigin}</Text>
    </View>
    
    <View style={styles.row}>
      <Text style={styles.label}>Hobbies:</Text>
      <View style={styles.tagsContainer}>
        {hobbies && hobbies.length ? (
          hobbies.map((hobby, hobbyIdx) => (
            <Text key={hobbyIdx} style={styles.tag}>
              {hobby}
            </Text>
          ))
        ) : null}
      </View>
    </View>

    <View style={styles.row}>
      <Text style={styles.label}>Marital Status:</Text>
      <Text style={styles.value}>{maritalStatus}</Text>
    </View>
    
    <View style={styles.row}>
      <Text style={styles.label}>Religion:</Text>
      <Text style={styles.value}>{religion}</Text>
    </View>
  </View>
);

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);
const AnimatedView = Animated.createAnimatedComponent(View);

export const ReviewForm = observer(({ sections, hideTitle, previewInfo, type }: Props) => {
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([0]));

  const toggleSection = (index: number) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const isExpanded = (index: number) => expandedSections.has(index);

  return (
    <View style={styles.container}>
      {!hideTitle && (
        <Text style={styles.title}>Review Form</Text>
      )}
      
      {type === CommonUpsertBoxTypes.Register && previewInfo && (
        <ProfileImagePreview 
          avatar={previewInfo.avatar}
          bgThumbnail={previewInfo.bgThumbnail}
          username={previewInfo.username}
        />
      )}

      <View style={styles.sectionsContainer}>
        {sections.map((section, index) => {
          const isExpandedSection = isExpanded(index);
          const height = useSharedValue(isExpandedSection ? 1 : 0);
          const rotation = useSharedValue(isExpandedSection ? 1 : 0);

          const animatedStyle = useAnimatedStyle(() => ({
            height: interpolate(
              height.value,
              [0, 1],
              [0, 500], // Adjust based on content height
              Extrapolate.CLAMP
            ),
            opacity: interpolate(
              height.value,
              [0, 1],
              [0, 1],
              Extrapolate.CLAMP
            )
          }));

          const arrowStyle = useAnimatedStyle(() => ({
            transform: [{ rotate: `${interpolate(
              rotation.value,
              [0, 1],
              [0, 180]
            )}deg` }]
          }));

          return (
            <View key={index} style={styles.section}>
              <AnimatedTouchable
                style={styles.sectionHeader}
                onPress={() => {
                  height.value = withTiming(isExpandedSection ? 0 : 1);
                  rotation.value = withTiming(isExpandedSection ? 0 : 1);
                  toggleSection(index);
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <Animated.View style={[styles.arrow, arrowStyle]}>
                  <Text style={styles.arrowText}>▼</Text>
                </Animated.View>
              </AnimatedTouchable>

              <AnimatedView style={[styles.sectionContent, animatedStyle]}>
                <View style={styles.sectionContentInner}>
                  {section.jsx}
                </View>
              </AnimatedView>
            </View>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  title: {
    fontWeight: '500',
    fontSize: 18,
    padding: 16,
    color: '#374151',
  },
  sectionsContainer: {
    width: '100%',
  },
  section: {
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  sectionHeader: {
    width: '100%',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  sectionTitle: {
    fontWeight: '500',
    fontSize: 16,
    color: '#374151',
  },
  arrow: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: {
    fontSize: 12,
    color: '#6b7280',
  },
  sectionContent: {
    overflow: 'hidden',
  },
  sectionContentInner: {
    padding: 16,
  },
  sectionContainer: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  label: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#374151',
    marginRight: 8,
  },
  value: {
    fontSize: 14,
    color: '#6b7280',
    flexShrink: 1,
  },
  avatarImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  tag: {
    fontSize: 14,
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
});