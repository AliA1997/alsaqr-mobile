import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
  Modal
} from 'react-native';
import { Formik } from 'formik';
import { observer } from 'mobx-react-lite';
import { PagingParams } from 'models/common';
import { FilterKeys, useStore } from '@stores/index';
import { CommonUpsertBoxTypes, CreateListOrCommunityForm, PostToDisplay, UserItemToDisplay } from 'typings.d';
import { ListOrCommunityFormInputs } from './ListOrCommunityForm';
import UsersFeed from '@components/users/UsersFeed';
import { default as PostsFeed } from '@components/shared/Feed';
import { ReviewForm, ReviewUpsertListOrCommunity, ReviewPostsAdded, ReviewUsersAdded } from './ReviewForm';
import { DEFAULT_CREATED_LIST_OR_COMMUNITY_FORM } from '@utils/constants';


interface Props {
  type: CommonUpsertBoxTypes;
  loggedInUserId: string;
  communityId?: string;
}

function ListOrCommunityUpsertModal({ type, loggedInUserId, communityId }: Props) {
  const toastMessage = useMemo(
    () => type === CommonUpsertBoxTypes.List 
      ? 'New List Created' 
      : type === CommonUpsertBoxTypes.CommunityDiscussion
        ? "Community Discussion Started" : 'New Community Found', 
    [type]
  );

  const { modalStore, communityFeedStore, communityDiscussionFeedStore, listFeedStore } = useStore();
  const { closeModal } = modalStore;

  const currentStep = useMemo(() => {
    if (type === CommonUpsertBoxTypes.Community) return (communityFeedStore.currentStepInCommunityCreation ?? 0);
    else if (type === CommonUpsertBoxTypes.CommunityDiscussion) return (communityDiscussionFeedStore.currentStepInCommunityDiscussionCreation ?? 0);
    else return (listFeedStore.currentStepInListCreation ?? 0);
  }, [type, communityFeedStore.currentStepInCommunityCreation, communityDiscussionFeedStore.currentStepInCommunityDiscussionCreation, listFeedStore.currentStepInListCreation]);

  const currentForm = useMemo(() => {
    if (type === CommonUpsertBoxTypes.Community) return communityFeedStore.communityCreationForm;
    else if (type === CommonUpsertBoxTypes.CommunityDiscussion) return communityDiscussionFeedStore.communityDiscussionCreationForm;
    else return listFeedStore.listCreationForm;
  }, [type, communityFeedStore.communityCreationForm, communityDiscussionFeedStore.communityDiscussionCreationForm, listFeedStore.listCreationForm]);

  const setCurrentStep = (val: number, form: CreateListOrCommunityForm) => {
    if (type === CommonUpsertBoxTypes.Community) {
      communityFeedStore.setCommunityCreationForm(form);
      return communityFeedStore.setCurrentStepInCommunityCreation(val);
    } else if (type === CommonUpsertBoxTypes.CommunityDiscussion) {
      communityDiscussionFeedStore.setCommunityDiscussionCreationForm(form);
      return communityDiscussionFeedStore.setCurrentStepInCommunityDiscussionCreation(val);
    } else {
      listFeedStore.setListCreationForm(form);
      return listFeedStore.setCurrentStepInListCreation(val);
    }
  };

  const feedLoadingInitial = useMemo(() => {
    if (type === CommonUpsertBoxTypes.Community) return communityFeedStore.loadingInitial;
    else if (type === CommonUpsertBoxTypes.CommunityDiscussion) return communityDiscussionFeedStore.loadingInitial;
    else return listFeedStore.loadingInitial;
  }, [communityFeedStore.loadingInitial, communityDiscussionFeedStore.loadingInitial, listFeedStore.loadingInitial]);

  const resetPagingParams = useCallback(() => {
    if (type === CommonUpsertBoxTypes.Community)
      communityFeedStore.setPagingParams(new PagingParams(1, 10));
    else if (type === CommonUpsertBoxTypes.CommunityDiscussion)
      communityDiscussionFeedStore.setPagingParams(new PagingParams(1, 10));
    else
      listFeedStore.setPagingParams(new PagingParams(1, 10));
  }, [type]);

  const upsert = useCallback(
    (form: any, userId: string, communityId?: string) => {
      if (type === CommonUpsertBoxTypes.Community)
        return communityFeedStore.addCommunity(form, userId);
      else if (type === CommonUpsertBoxTypes.CommunityDiscussion)
        return communityDiscussionFeedStore.addCommunityDiscussion(form, userId, communityId!);
      else
        return listFeedStore.addList(form, userId);
    },
    [type]
  );

  const upsertLoading = useMemo(() => {
    if (type === CommonUpsertBoxTypes.Community) return communityFeedStore.loadingUpsert;
    else if (type === CommonUpsertBoxTypes.CommunityDiscussion) return communityDiscussionFeedStore.loadingUpsert;
    else return listFeedStore.loadingUpsert;
  }, [communityFeedStore.loadingUpsert, communityDiscussionFeedStore.loadingUpsert, listFeedStore.loadingUpsert]);

  const postRecord = async (values: any) => {
    let infoToUpsert: CreateListOrCommunityForm | undefined;

    if (type === CommonUpsertBoxTypes.Community) {
      infoToUpsert = {
        name: values.name,
        avatarOrBannerImage: values.avatarOrBannerImage,
        isPrivate: values.isPrivate,
        tags: values.tags,
        usersAdded: values.usersAdded,
        postsAdded: []
      };
    } else if (type === CommonUpsertBoxTypes.CommunityDiscussion) {
      infoToUpsert = {
        name: values.name,
        avatarOrBannerImage: '',
        isPrivate: values.isPrivate,
        tags: values.tags,
        usersAdded: values.usersAdded,
        postsAdded: []
      };
    } else if (type === CommonUpsertBoxTypes.List) {
      infoToUpsert = {
        name: values.name,
        avatarOrBannerImage: values.avatarOrBannerImage,
        isPrivate: values.isPrivate,
        tags: values.tags,
        usersAdded: values.usersAdded,
        postsAdded: values.postsAdded
      };
    }

    try {
      if (type === CommonUpsertBoxTypes.CommunityDiscussion)
        await upsert(infoToUpsert, loggedInUserId, communityId);
      else
        await upsert(infoToUpsert, loggedInUserId);

      resetPagingParams();
      setCurrentStep(0, DEFAULT_CREATED_LIST_OR_COMMUNITY_FORM);
      closeModal();
      
      Alert.alert('Success', toastMessage, [{ text: 'OK' }]);
      await loadListsOrCommunities();
    } catch (error) {
      Alert.alert('Error', 'Failed to create');
    }
  };

  const loadListsOrCommunities = useCallback(() => {
    if (type === CommonUpsertBoxTypes.Community) return communityFeedStore.loadCommunities(loggedInUserId);
    else if (type === CommonUpsertBoxTypes.CommunityDiscussion) return communityDiscussionFeedStore.loadCommunityDiscussions(loggedInUserId, communityId!);
    else return listFeedStore.loadLists(loggedInUserId);
  }, [type]);

  const showAddPosts = useMemo(() => type === CommonUpsertBoxTypes.List ? currentStep === 1 : false, [currentStep]);
  const showAddUsers = useMemo(() => type === CommonUpsertBoxTypes.List ? currentStep === 2 : currentStep === 1, [currentStep]);
  const showReviewForm = useMemo(() => type === CommonUpsertBoxTypes.List ? currentStep === 3 : currentStep === 2, [currentStep]);
  const lastStepBeforeReview = useMemo(() => type === CommonUpsertBoxTypes.List ? 2 : 1, [type]);
  
  const reviewInfoSectionTitle = useMemo(() => {
    if (type === CommonUpsertBoxTypes.Community) return "Community Info";
    else if (type === CommonUpsertBoxTypes.CommunityDiscussion) return "Community Discussion Info";
    else return "List Info";
  }, [type]);

  return (
    <Modal
        visible={true}
        transparent={true}
        animationType="slide"
        onRequestClose={closeModal}
    >
      <ScrollView style={styles.container}>
        <Formik
          initialValues={{
            name: currentForm?.name ?? '',
            avatarOrBannerImage: currentForm?.avatarOrBannerImage ?? '',
            isPrivate: currentForm?.isPrivate ?? 'public',
            tags: currentForm?.tags && currentForm?.tags.length > 0 ? currentForm?.tags : [],
            usersAdded: currentForm?.usersAdded && currentForm?.usersAdded.length > 0 ? currentForm?.usersAdded : [],
            postsAdded: []
          } as CreateListOrCommunityForm}
          validate={values => {
            const errors: any = {};
            if (!values.name) {
              errors.name = 'Name is required';
            } else if (type != CommonUpsertBoxTypes.CommunityDiscussion && !values.avatarOrBannerImage) {
              errors.avatarOrBannerImage = type === CommonUpsertBoxTypes.Community ? 'Community avatar is required' : 'List banner image is required';
            } else if (!values.tags || !values.tags.length) {
              errors.tags = 'Tags is required';
            }
            return errors;
          }}
          onSubmit={async (values, { setSubmitting }) => {
            await postRecord(values);
            setSubmitting(false);
          }}
        >
          {({
            values,
            errors,
            handleSubmit,
            setFieldValue,
            isSubmitting,
          }) => (
            <View style={styles.formContainer}>
              {type === CommonUpsertBoxTypes.Community && values.avatarOrBannerImage ? (
                <Image
                  source={{ uri: values.avatarOrBannerImage }}
                  style={styles.communityAvatar}
                />
              ) : type === CommonUpsertBoxTypes.List && values.avatarOrBannerImage ? (
                <View style={[styles.listBanner, { 
                  experimental_backgroundImage: `url(${values.avatarOrBannerImage})` 
                }]} />
              ) : null}

              {currentStep === 0 && (
                <ListOrCommunityFormInputs type={type} />
              )}

              {showAddPosts && (
                <PostsFeed
                  title="Posts to Add"
                  hideTweetBox={true}
                  filterKey={FilterKeys.SearchPosts}
                  onAdd={(p: PostToDisplay) => {
                    const postFoundIdx = values.postsAdded.findIndex(pst => pst.post.id === p.post.id);
                    if (postFoundIdx !== -1) {
                      const newPostsAddedArray = values.postsAdded.slice();
                      newPostsAddedArray.splice(postFoundIdx, 1);
                      setFieldValue('postsAdded', newPostsAddedArray);
                    } else {
                      const distinctPosts = Array.from(new Set([...values.postsAdded, p]).values());
                      setFieldValue('postsAdded', distinctPosts);
                    }
                  }}
                  postsAlreadyAddedByIds={values.postsAdded.map(pst => pst.post.id)}
                />
              )}

              {showAddUsers && (
                <UsersFeed
                  title="Users to Add"
                  loggedInUserId={loggedInUserId}
                  filterKey={FilterKeys.SearchUsers}
                  onAddOrFollow={(u: UserItemToDisplay) => {
                    const userFoundIdx = values.usersAdded.findIndex(user => user.user.id === u.user.id);
                    if (userFoundIdx !== -1) {
                      const newUsersAddedArray = values.usersAdded.slice();
                      newUsersAddedArray.splice(userFoundIdx, 1);
                      setFieldValue('usersAdded', newUsersAddedArray);
                    } else {
                      const distinctUsers = Array.from(new Set([...values.usersAdded, u]).values());
                      setFieldValue('usersAdded', distinctUsers);
                    }
                  }}
                  usersAlreadyAddedOrFollowedByIds={values.usersAdded.map(u => u.user.id)}
                />
              )}

              {showReviewForm && (
                <ReviewForm
                  sections={(() => {
                    const sections = [
                      {
                        title: reviewInfoSectionTitle,
                        jsx: (
                          <ReviewUpsertListOrCommunity
                            name={values.name}
                            avatarOrImage={values.avatarOrBannerImage}
                            visibility={values.isPrivate}
                            tags={values.tags}
                            type={type}
                          />
                        ),
                      },
                      {
                        title: 'Users Added',
                        jsx: (
                          <ReviewUsersAdded
                            usersAdded={values.usersAdded}
                          />
                        ),
                      }
                    ];

                    if (type === CommonUpsertBoxTypes.List) {
                      return [
                        sections[0],
                        {
                          title: 'Posts Added',
                          jsx: (
                            <ReviewPostsAdded
                              postsAdded={values.postsAdded}
                            />
                          ),
                        },
                        sections[1]
                      ];
                    }

                    return sections;
                  })()}
                  type={type}
                />
              )}

              <View style={styles.buttonContainer}>
                {currentStep > 0 && (
                  <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => setCurrentStep(currentStep - 1, values)}
                  >
                    <Text style={styles.backButtonText}>Back</Text>
                  </TouchableOpacity>
                )}

                {currentStep === (lastStepBeforeReview + 1) ? (
                  <TouchableOpacity
                    style={[styles.submitButton, (Object.values(errors).some(v => !!v) || feedLoadingInitial) && styles.disabledButton]}
                    onPress={() => handleSubmit()}
                    disabled={Object.values(errors).some(v => !!v) || feedLoadingInitial}
                  >
                    {upsertLoading ? (
                      <ActivityIndicator color="white" />
                    ) : (
                      <Text style={styles.buttonText}>Submit</Text>
                    )}
                  </TouchableOpacity>
                ) : currentStep === lastStepBeforeReview ? (
                  <TouchableOpacity
                    style={[styles.nextButton, Object.values(errors).some(v => !!v) && styles.disabledButton]}
                    onPress={() => setCurrentStep(currentStep + 1, values)}
                    disabled={Object.values(errors).some(v => !!v)}
                  >
                    <Text style={styles.buttonText}>Review</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[styles.nextButton, Object.values(errors).some(v => !!v) && styles.disabledButton]}
                    onPress={() => setCurrentStep(currentStep + 1, values)}
                    disabled={Object.values(errors).some(v => !!v)}
                  >
                    <Text style={styles.buttonText}>Next</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        </Formik>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  formContainer: {
    flex: 1,
  },
  communityAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignSelf: 'center',
    marginBottom: 16,
  },
  listBanner: {
    height: 100,
    width: '100%',
    marginBottom: 16,
    backgroundColor: '#f0f0f0',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    gap: 8,
  },
  backButton: {
    borderRadius: 25,
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 20,
    paddingVertical: 10,
    flex: 1,
  },
  backButtonText: {
    color: '#374151',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  nextButton: {
    borderRadius: 25,
    backgroundColor: '#maydan',
    paddingHorizontal: 20,
    paddingVertical: 10,
    flex: 1,
  },
  submitButton: {
    borderRadius: 25,
    backgroundColor: '#maydan',
    paddingHorizontal: 20,
    paddingVertical: 10,
    flex: 1,
  },
  disabledButton: {
    opacity: 0.4,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default observer(ListOrCommunityUpsertModal);