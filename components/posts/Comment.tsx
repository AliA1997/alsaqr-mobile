import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  GestureResponderEvent,
  Linking,
  Share,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { observer } from 'mobx-react-lite';

import type { CommentToDisplay, User } from 'typings.d';
import {
  getPercievedNumberOfRecord,
  stopPropagationOnClick,
  convertDateToDisplay, 
  formatTimeAgo
} from 'utils/format';
import { useStore } from '@stores/index';
import { LoginModal } from '@components/common/AuthModal';
import { LikesIconButton, RePostedIconButton } from '../common/IconButtons';
import MoreSection from '@components/common/MoreSection';
import { ConfirmModal } from '@components/common/Modal';
import { TagOrLabel } from '@components/common/Titles';
import Entypo from '@expo/vector-icons/Entypo';
import { FadeInView } from '@components/common/FadeInView';


interface Props {
  commentToDisplay: CommentToDisplay;
  showLabel?: boolean;
  onlyDisplay?: boolean;
}

function CommentComponent({ commentToDisplay, showLabel, onlyDisplay }: Props) {
  const navigation = useNavigation();
  const { authStore, commentFeedStore, modalStore } = useStore();
  const { currentSessionUser } = authStore;
  const { showModal, closeModal } = modalStore;
  const [mounted, setMounted] = useState<boolean>(false);
  const { rePostComment, likedComment, loadComments, deleteYourComment } = commentFeedStore;
  const [isRePosted, setIsRePosted] = useState<boolean>(false);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const userId = useMemo(() => currentSessionUser ? currentSessionUser.id : "", [currentSessionUser]);

  const initiallyBooleanValues = useRef<{
    reposted: boolean;
    liked: boolean;
  }>({
    reposted: false,
    liked: false,
  });

  const refreshComments = async () => {
    await loadComments(commentToDisplay.postId);
  };

  useEffect(() => {
    setMounted(true);
    return () => {
      setMounted(false);
    };
  }, []);

  useLayoutEffect(() => {
    const isLikedBefore = commentToDisplay.likers.some(l => l.id === currentSessionUser?.id);
    const isRepostedBefore = commentToDisplay.reposters.some(rp => rp.id === currentSessionUser?.id);
    
    initiallyBooleanValues.current = {
      liked: mounted ? isLiked : isLikedBefore,
      reposted: mounted ? isRePosted : isRepostedBefore
    };
  }, [commentToDisplay.id, refreshComments]);

  useEffect(() => {
    setIsLiked(initiallyBooleanValues.current?.liked ?? false);
    setIsRePosted(initiallyBooleanValues.current?.reposted ?? false);
  }, [initiallyBooleanValues.current]);

  const numberOfRePosts = useMemo(
    () =>
      getPercievedNumberOfRecord<User>(
        isRePosted,
        initiallyBooleanValues.current?.reposted,
        commentToDisplay.reposters ?? [],
        mounted,
        currentSessionUser?.id
      ),
    [(mounted && isRePosted), (mounted && !isRePosted)]
  );

  const numberOfLikes = useMemo(
    () =>
      getPercievedNumberOfRecord<User>(
        isLiked,
        initiallyBooleanValues.current?.liked,
        commentToDisplay.likers ?? [],
        mounted,
        currentSessionUser?.id
      ),
    [(mounted && isLiked), (mounted && !isLiked)]
  );

  const checkUserIsLoggedInBeforeUpdatingComment = async (
    callback: () => Promise<void>
  ) => {
    if (!currentSessionUser) 
      return showModal(<LoginModal />);
    await callback();
  };

  const navigateToCommentUser = () => {
    // navigation.navigate('UserProfile', { username: commentToDisplay.username });
  };

  const navigateToComment = () => {
    // navigation.navigate('CommentDetail', { commentId: commentToDisplay.id });
  };

  const onLikeComment = async () => {
    const beforeUpdate = isLiked;
    try {
      await checkUserIsLoggedInBeforeUpdatingComment(async () => {
        setIsLiked(!isLiked);
        await likedComment({
          statusId: commentToDisplay.id,
          userId: userId!,
          liked: isLiked
        });
      });
    } catch {
      setIsLiked(beforeUpdate);
    }
  };

  const onRepostComment = async () => {
    const beforeUpdate = isRePosted;
    try {
      await checkUserIsLoggedInBeforeUpdatingComment(async () => {
        setIsRePosted(!isRePosted);
        await rePostComment({
          statusId: commentToDisplay.id,
          userId: userId!,
          reposted: isRePosted
        });
      });
    } catch {
      setIsRePosted(beforeUpdate);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this comment by ${commentToDisplay.username}: ${commentToDisplay.text}`,
        url: commentToDisplay.image, // Optional image URL
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const moreOptions = useMemo(() => {
    const defaultOpts = [];

    if (commentToDisplay.userId === currentSessionUser?.id) {
      defaultOpts.push({
        title: 'Delete Your Comment',
        onPress: async () => {
          showModal(
            <ConfirmModal
              visible={true}
              title="Delete this Comment"
              declineButtonText="Cancel"
              onClose={() => closeModal()}
              onConfirm={async () => {
                await deleteYourComment(commentToDisplay.id);
                closeModal();
                refreshComments();
              }}
              confirmMessage="Are you sure you want to delete this comment forever?"
              confirmButtonText="Delete Comment"
            />
          );
        },
        Icon: () => <Entypo name="trash" size={24} color="black" />,
      });
    }

    return defaultOpts;
  }, [commentToDisplay.id]);

  const handlePress = (e: GestureResponderEvent, callback: () => void) => {
    if (onlyDisplay) return;
    e.stopPropagation();
    callback();
  };

  return (
    <View style={[
      styles.container,
      !onlyDisplay && styles.interactiveContainer
    ]}>
      {showLabel && (
        <View style={styles.labelContainer}>
          <TagOrLabel 
            color="commentGradient"
            size="md"
          >
            Comment
          </TagOrLabel>
        </View>
      )}
      
      <View style={styles.contentContainer}>
        {!onlyDisplay && (
          <TouchableOpacity 
            style={styles.overlayTouchable}
            onPress={navigateToComment}
            activeOpacity={0.9}
          />
        )}
        
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={(e) => handlePress(e, navigateToCommentUser)}
            disabled={onlyDisplay}
          >
            <Image
              style={styles.avatar}
              source={{ uri: commentToDisplay.profileImg }}
              resizeMode="cover"
            />
          </TouchableOpacity>
          
          <View style={styles.content}>
            <View style={styles.userInfo}>
              <TouchableOpacity 
                onPress={(e) => handlePress(e, navigateToCommentUser)}
                disabled={onlyDisplay}
              >
                <Text style={styles.username}>{commentToDisplay.username}</Text>
              </TouchableOpacity>
              
              {userId === commentToDisplay.username && (
                <Text style={styles.verifiedIcon}>✓</Text>
              )}
              
              <TouchableOpacity 
                onPress={(e) => handlePress(e, navigateToCommentUser)}
                disabled={onlyDisplay}
              >
                <Text style={styles.usernameHandle}>
                  @{commentToDisplay.username?.replace(/\s+/g, "")}
                </Text>
              </TouchableOpacity>
              
              <Text style={styles.timestamp}>
                {formatTimeAgo(convertDateToDisplay(commentToDisplay?.createdAt))}
              </Text>
            </View>
            
            <Text style={styles.commentText}>{commentToDisplay.text}</Text>
            
            {commentToDisplay.image && (
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: commentToDisplay.image }}
                  style={styles.image}
                  resizeMode="cover"
                />
              </View>
            )}
          </View>
        </View>

        {!onlyDisplay && (
          <>
            {moreOptions.length > 0 && (
              <MoreSection
                moreOptions={moreOptions}
                moreOptionStyle={styles.moreSection}
              />
            )}
            
            <View style={styles.actionsContainer}>
              <RePostedIconButton
                onPress={onRepostComment}
                numberOfRePosts={numberOfRePosts}
                isRePosted={isRePosted}
                disabled={onlyDisplay}
              />
              
              <LikesIconButton
                onPress={onLikeComment}
                numberOfLikes={numberOfLikes}
                isLiked={isLiked}
                disabled={onlyDisplay}
              />
              
              <FadeInView>
                <TouchableOpacity 
                  onPress={handleShare}
                  style={styles.shareButton}
                  disabled={onlyDisplay}
                >
                  <Entypo name="upload" size={24} color="black" />
                </TouchableOpacity>
              </FadeInView>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f3f4f6',
    padding: 20,
    backgroundColor: '#ffffff',
  },
  interactiveContainer: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  labelContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
  },
  contentContainer: {
    flex: 1,
  },
  overlayTouchable: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    zIndex: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  username: {
    fontWeight: 'bold',
    marginRight: 4,
    color: '#000',
  },
  verifiedIcon: {
    color: '#00ADED',
    fontSize: 16,
    marginRight: 4,
  },
  usernameHandle: {
    fontSize: 14,
    color: '#6b7280',
    marginRight: 8,
  },
  timestamp: {
    fontSize: 14,
    color: '#6b7280',
  },
  commentText: {
    fontSize: 16,
    lineHeight: 20,
    marginBottom: 12,
    color: '#000',
  },
  imageContainer: {
    width: 300,
    height: 200,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingHorizontal: 8,
  },
  shareButton: {
    padding: 8,
  },
  shareIcon: {
    width: 20,
    height: 20,
    color: '#9ca3af',
  },
  moreSection: {
    // Custom styles for more section
  },
});

export default observer(CommentComponent);