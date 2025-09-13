import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TextInput,
  Share,
} from 'react-native';
import { Pressable, GestureHandlerRootView } from 'react-native-gesture-handler';
import { observer } from 'mobx-react-lite';
import * as ImagePicker from 'expo-image-picker';

import type { CommentForm, PostToDisplay, User } from 'typings.d';
import { FilterKeys, useStore } from '@stores/index';
import { LoginModal } from '@components/common/AuthModal';
import {
  getPercievedNumberOfRecord,
  convertDateToDisplay,
  formatTimeAgo
} from '@utils/format';
import {
  AddOrFollowButton,
  BookmarkedIconButton,
  CommentIconButton,
  LikesIconButton,
  RePostedIconButton
} from '../common/IconButtons';

import MoreSection from '@components/common/MoreSection';
import { ConfirmModal } from '@components/common/Modal';
import CommentFeed from '@components/shared/CommentFeed';
import { TagOrLabel } from '@components/common/Titles';
import Entypo from '@expo/vector-icons/Entypo';
import EvilIcons from '@expo/vector-icons/EvilIcons';
import { SaveToListModal } from '@components/list/ListModal';
import { FadeInView } from '@components/common/FadeInView';
import { useNavigation, useRouter } from 'expo-router';
import { PressableEvent } from 'react-native-gesture-handler/lib/typescript/components/Pressable/PressableProps';

interface Props {
  postToDisplay: PostToDisplay;
  filterKey?: FilterKeys;
  canAdd?: boolean;
  onAdd?: (pst: PostToDisplay) => void;
  postsAlreadyAddedByIds?: string[];
  showLabel?: boolean;
  onlyDisplay?: boolean;
}

function PostComponent({
  postToDisplay,
  filterKey,
  canAdd,
  onAdd,
  postsAlreadyAddedByIds,
  showLabel,
  onlyDisplay
}: Props) {
  const router = useRouter();
  const navigation = useNavigation();
  const [mounted, setMounted] = useState<boolean>(false);
  const { authStore, commentFeedStore, feedStore, modalStore } = useStore();
  const { currentSessionUser } = authStore;
  const { showModal, closeModal } = modalStore;
  const {
    rePost,
    likedPost,
    bookmarkPost,
    deleteYourPost
  } = feedStore;
  const { addComment } = commentFeedStore;
  const [input, setInput] = useState<string>("");
  const [image, setImage] = useState<string>("");
  const [commentBoxOpen, setCommentBoxOpen] = useState<boolean>(false);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [isRePosted, setIsRePosted] = useState<boolean>(false);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [isAdded, setIsAdded] = useState<boolean>(false);

  const initiallyBooleanValues = useRef<{
    retweeted: boolean;
    liked: boolean;
    commented: boolean;
  }>({
    retweeted: false,
    liked: false,
    commented: false,
  });

  useEffect(() => {
    setMounted(true);
    return () => {
      setMounted(false);
    };
  }, []);

  const numberOfRetweets = getPercievedNumberOfRecord<User>(
    isRePosted,
    initiallyBooleanValues.current?.retweeted,
    postToDisplay.reposters ?? [],
    mounted,
    currentSessionUser?.id
  );

  const numberOfLikes = getPercievedNumberOfRecord<User>(
    isLiked,
    initiallyBooleanValues.current?.liked,
    postToDisplay.likers ?? [],
    mounted,
    currentSessionUser?.id
  );

  const numberOfComments = postToDisplay.comments.length;

  const postInfo = postToDisplay.post;

  const checkUserIsLoggedInBeforeUpdatingTweet = async (
    callback: () => Promise<void>
  ) => {
    if (!currentSessionUser)
      return showModal(<LoginModal />);
    await callback();
  };

  useEffect(() => {
    if (currentSessionUser) {
      const likedPosts = currentSessionUser ? (currentSessionUser as any)["likedPosts"] : [];
      const postAlreadyLiked = postToDisplay.likers.some((l: any) => l.id === currentSessionUser?.id);
      const reposts = currentSessionUser ? (currentSessionUser as any)["reposts"] : [];
      const postAlreadyReposted = postToDisplay.reposters.some((l: any) => l.id === currentSessionUser?.id);

      const twtAlreadyLiked =
        postAlreadyLiked ||
        (likedPosts?.some((likedPost: string) => likedPost === postInfo.id) ?? false);

      const twtAlreadyRetweeted =
        postAlreadyReposted ||
        (reposts?.some((repost: string) => repost === postInfo.id) ?? false);

      const twtAlreadyBookmarked =
        (currentSessionUser as any).bookmarks?.some((bk: string) => bk === postInfo.id) ?? false;

      if (postsAlreadyAddedByIds)
        setIsAdded(postsAlreadyAddedByIds.some(pstId => pstId === postInfo.id));

      initiallyBooleanValues.current = {
        liked: twtAlreadyLiked,
        retweeted: twtAlreadyRetweeted,
        commented: false,
      };
      setIsBookmarked(twtAlreadyBookmarked);
      setIsRePosted(twtAlreadyRetweeted);
      setIsLiked(twtAlreadyLiked);
    }
  }, [currentSessionUser]);

  useEffect(() => {
    setIsLiked(initiallyBooleanValues.current?.liked ?? false);
    setIsRePosted(initiallyBooleanValues.current?.retweeted ?? false);
  }, [initiallyBooleanValues.current]);

  const handleSubmit = async () => {
    // Toast.show({
    //   type: 'info',
    //   text1: 'Posting Comment...',
    //   position: 'bottom',
    // });

    const newComment: CommentForm = {
      id: `comment_${Date.now()}`,
      postId: postInfo.id,
      userId: postInfo.userId!,
      text: input,
      image: image
    };

    try {
      await addComment(newComment);
      // Toast.show({
      //   type: 'success',
      //   text1: 'Comment Posted!',
      //   position: 'bottom',
      // });
      setInput("");
      setImage("");
      setCommentBoxOpen(false);
    } catch (error) {
      // Toast.show({
      //   type: 'error',
      //   text1: 'Failed to post comment',
      //   position: 'bottom',
      // });
    }
  };

  const navigateToTweetUser = () => {
    router.push(`/(drawer)/profile/profileDetails?id=${postToDisplay.post.userId}`);
  };

  const navigateToPost = () => {
    router.push(`/(drawer)/posts/postDetails?id=${postToDisplay.post.id}`);
  };

  const onLikeTweet = async () => {
    const beforeUpdate = isLiked;
    try {
      await checkUserIsLoggedInBeforeUpdatingTweet(async () => {
        setIsLiked(!isLiked);
        await likedPost({
          statusId: postInfo.id,
          userId: userId!,
          liked: isLiked
        });
      });
    } catch {
      setIsLiked(beforeUpdate);
    }
  };

  const onRetweet = async () => {
    const beforeUpdate = isRePosted;
    try {
      await checkUserIsLoggedInBeforeUpdatingTweet(async () => {
        setIsRePosted(!isRePosted);
        await rePost({
          statusId: postInfo.id,
          userId: userId!,
          reposted: isRePosted
        });
      });
    } catch {
      setIsRePosted(beforeUpdate);
    }
  };

  const onBookmarkTweet = async () => {
    const beforeUpdate = isBookmarked;
    try {
      await checkUserIsLoggedInBeforeUpdatingTweet(async () => {
        setIsBookmarked(!isBookmarked);
        await bookmarkPost({
          statusId: postInfo.id,
          userId: userId!,
          bookmarked: isBookmarked
        });
      });
    } catch {
      setIsBookmarked(beforeUpdate);
    }
  };

  const userId = currentSessionUser ? currentSessionUser.id : "";
  const isSearchedPosts = (filterKey ?? FilterKeys.Normal) === FilterKeys.SearchPosts;

  const onIsAlreadyAdded = async () => {
    const beforeUpdate = isAdded;
    try {
      await checkUserIsLoggedInBeforeUpdatingTweet(async () => {
        setIsAdded(!isAdded);
        onAdd!(postToDisplay);
      });
    } catch {
      setIsAdded(beforeUpdate);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this post by ${postToDisplay.username}: ${postInfo.text}`,
        url: postInfo.image,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const moreOptions = useMemo(() => {
    const defaultOpts = [
      {
        title: 'Save to List',
        onPress: async () => {
          showModal(
            <SaveToListModal
              relatedEntityType="post"
              info={postToDisplay}
              onClose={() => {
                closeModal();
              }}
            />
          );
        },
        Icon: () => <Entypo name="circle-with-plus" size={24} color="black" />,
      }
    ];

    if (postInfo.userId === currentSessionUser?.id) {
      defaultOpts.push({
        title: 'Delete Your Post',
        onPress: async () => {
          showModal(
            <ConfirmModal
              visible={true}
              title="Delete this Post"
              declineButtonText='Camcel Delete'
              onClose={() => closeModal()}
              onConfirm={async () => {
                await deleteYourPost(postInfo.id);
                closeModal();
              }}
              confirmMessage="Are you sure you want to delete this post forever?"
              confirmButtonText="Delete Post"
            />
          );
        },
        Icon: () => <Entypo name="trash" size={24} color="black" />,
      });
    }

    return defaultOpts;
  }, [postInfo.id]);

  const handlePress = (callback: () => void) => (e: PressableEvent) => {
    if (onlyDisplay) return;
    callback();
  };

  return (
    <GestureHandlerRootView style={[
      styles.container,
      !onlyDisplay && styles.interactiveContainer,
    ]}>
      <View style={styles.labelContainer}>
        {showLabel && (
          <TagOrLabel
            color="postGradient"
            size="md"
          >
            Post
          </TagOrLabel>
        )}
        {!onlyDisplay && (
          <MoreSection
            moreOptions={moreOptions}
            moreOptionStyle={showLabel ? styles.right10 : null}
          />
        )}
      </View>

      {canAdd && (
        <AddOrFollowButton
          title=""
          isAdded={isAdded ?? false}
          filterKey={filterKey ?? FilterKeys.Normal}
          onIsAlreadyAdded={onIsAlreadyAdded!}
        />
      )}

      <View style={styles.contentContainer}>
        {!onlyDisplay && (
          <Pressable
            style={styles.overlayTouchable}
            onPress={handlePress(navigateToPost)}
            accessibilityRole="button"
          />
        )}

        <View style={styles.header}>
          <Pressable
            onPress={handlePress(navigateToTweetUser)}
            disabled={onlyDisplay}
          >
            <Image
              style={styles.avatar}
              source={{ uri: postToDisplay.profileImg }}
              resizeMode="cover"
            />
          </Pressable>

          <View style={styles.content}>
            <View style={styles.userInfo}>
              <Pressable
                onPress={handlePress(navigateToTweetUser)}
                disabled={onlyDisplay}
              >
                <Text style={styles.username}>{postToDisplay.username}</Text>
              </Pressable>

              {userId === postToDisplay.username && (
                <Text style={styles.verifiedIcon}>✓</Text>
              )}

              <Pressable
                onPress={handlePress(navigateToTweetUser)}
                disabled={onlyDisplay}
              >
                <Text style={styles.usernameHandle}>
                  @{postToDisplay.username?.replace(/\s+/g, "")}
                </Text>
              </Pressable>

              <Text style={styles.timestamp}>
                {formatTimeAgo(convertDateToDisplay(postInfo?.createdAt))}
              </Text>
            </View>

            <Text style={styles.postText}>{postInfo.text}</Text>

            {postInfo.tags.length > 0 && (
              <View style={styles.tagsContainer}>
                {postInfo.tags.map((tag: any, index: number) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            )}

            {postInfo.image && (
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: postInfo.image }}
                  style={styles.image}
                  resizeMode="cover"
                />
              </View>
            )}
          </View>
        </View>

        {!isSearchedPosts && (
          <>
            {!onlyDisplay && (
              <>

                <View style={styles.actionsContainer}>
                  <CommentIconButton
                    title=""
                    onPress={() => {
                      if (!currentSessionUser) {
                        showModal(<LoginModal />);
                      } else {
                        setCommentBoxOpen(!commentBoxOpen);
                      }
                    }}
                    numberOfComments={numberOfComments}
                    disabled={onlyDisplay}
                  />

                  <RePostedIconButton
                    onPress={onRetweet}
                    numberOfRePosts={numberOfRetweets}
                    isRePosted={isRePosted}
                    disabled={onlyDisplay}
                  />

                  <LikesIconButton
                    onPress={onLikeTweet}
                    numberOfLikes={numberOfLikes}
                    isLiked={isLiked}
                    disabled={onlyDisplay}
                  />

                  <BookmarkedIconButton
                    onPress={onBookmarkTweet}
                    isBookmarked={isBookmarked}
                    disabled={onlyDisplay}
                  />

                  <Pressable
                    onPress={handleShare}
                    style={styles.shareButton}
                    disabled={onlyDisplay}
                  >
                    <Entypo name="upload" size={20} color="black" style={styles.shareIcon} />
                  </Pressable>
                </View>
              </>
            )}
          </>
        )}

        {!isSearchedPosts && commentBoxOpen && userId && (
          <FadeInView>
            {image && (
              <FadeInView>
                <Pressable
                  onPress={() => setImage("")}
                  style={styles.removeImageButton}
                >
                  <EvilIcons name="close" size={24} color="black" style={styles.removeImageIcon} />
                </Pressable>
                <Image
                  source={{ uri: image }}
                  style={styles.previewImage}
                  resizeMode="cover"
                />
              </FadeInView>
            )}

            <View style={styles.commentInputContainer}>
              <TextInput
                value={input}
                onChangeText={setInput}
                style={styles.commentInput}
                placeholder="Write a comment..."
                multiline
              />

              <Pressable
                onPress={pickImage}
                style={styles.imageButton}
              >
                <Text style={styles.imageButtonText}>📷</Text>
              </Pressable>

              <Pressable
                onPress={handleSubmit}
                disabled={!input}
                style={[styles.submitButton, !input && styles.submitButtonDisabled]}
              >
                <Text style={styles.submitButtonText}>Post</Text>
              </Pressable>
            </View>
          </FadeInView>
        )}

        {!isSearchedPosts && commentBoxOpen && (
          <CommentFeed postId={postInfo.id} />
        )}
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f3f4f6',
    padding: 20,
    paddingTop: 10,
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
    marginLeft: 'auto',
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    zIndex: 10,
  },
  right10: {
    right: 40,
  },
  contentContainer: {
    flex: 1,
    position: 'relative',
  },
  overlayTouchable: {
    ...StyleSheet.absoluteFillObject,
    transform: 'scaleY(0.50)',
    backgroundColor: 'transparent',
    zIndex: 11,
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
    zIndex: 12,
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
  postText: {
    fontSize: 16,
    lineHeight: 20,
    marginBottom: 12,
    color: '#000',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 12,
  },
  tag: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagText: {
    color: '#0369a1',
    fontSize: 12,
  },
  imageContainer: {
    width: 150,
    height: 80,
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
    width: 24,
    height: 24,
    color: '#9ca3af',
  },
  commentFormContainer: {
    marginTop: 16,
  },
  imagePreviewContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 10,
    backgroundColor: '#dc2626',
    borderRadius: 15,
    padding: 4,
  },
  removeImageIcon: {
    width: 16,
    height: 16,
    color: '#ffffff',
  },
  previewImage: {
    width: 300,
    height: 200,
    borderRadius: 8,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 12,
  },
  commentInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    maxHeight: 100,
  },
  imageButton: {
    padding: 8,
    marginLeft: 8,
  },
  imageButtonText: {
    fontSize: 20,
  },
  submitButton: {
    padding: 8,
    backgroundColor: '#3b82f6',
    borderRadius: 6,
    marginLeft: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  submitButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});

export default observer(PostComponent);