import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Modal,
  TouchableWithoutFeedback,
  Pressable,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { Formik } from 'formik';

import { FilterKeys, useStore } from '@stores/index';
import { CommonUpsertBoxTypes, User, UserItemToDisplay, UserRegisterForm } from 'typings.d';
import { HobbiesAndOptionalInfoFormInputs, PersonalInfoFormInputs } from './RegisterForm';
import UsersFeed from '@components/users/UsersFeed';
import { ReviewForm, ReviewUserHobbiesAndOtherInfo, ReviewUserPersonalInfo, ReviewUsersAdded } from './ReviewForm';
import { ProfileImagePreview } from './Containers';
import { FadeInView } from './FadeInView';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { DiscordButton, FacebookButton, GoogleButton } from './Buttons';

export const LoginModal = observer(() => {
  const router = useRouter();
  const { authStore, modalStore } = useStore();
  const { currentSessionUser } = authStore;
  const { closeModal } = modalStore;

  return (
    <Modal
      visible={true}
      animationType="slide"
    >
        <View style={styles.modalOverlay}>
          <Pressable
            style={{ width: 40, height: 40, position: 'absolute', top: 40, right: 20, zIndex: 999, }}
            onPress={() => {
              closeModal();
              router.push('/(drawer)/posts');
            }}
          >
            <MaterialCommunityIcons name="close" size={35} color='black' />
          </Pressable>
          <View style={styles.loginModalContainer}>
            <View>
              <Text style={styles.loginTitle}>You have to be Logged In</Text>         
            </View>
            <GoogleButton styles={styles} />
            <FacebookButton styles={styles} />
            <DiscordButton styles={styles} />
          </View>
        </View>
    </Modal>
  );
});

type RegisterModalProps = {
  userInfo: { [key: string]: any } | undefined;
};

export const RegisterModal = observer(({ userInfo }: RegisterModalProps) => {
  const { authStore, modalStore } = useStore();
  const {
    setCurrentStepInUserRegistration,
    loadingRegistration,
    currentStepInUserRegistration,
    setCurrentRegistrationForm,
    currentRegistrationForm,
    completeRegistration,
  } = authStore;
  const { closeModal } = modalStore;
  const loggedInUserId = useMemo(() => userInfo?.id, [userInfo]);

  const setCurrentStep = useCallback(
    (val: number, currentForm?: UserRegisterForm) => {
      setCurrentStepInUserRegistration(val);
      if (val > 0 && currentForm) {
        setCurrentRegistrationForm(currentForm!);
      }
    },
    [currentStepInUserRegistration]
  );

  const currentStep = useMemo(() => currentStepInUserRegistration ?? 0, [currentStepInUserRegistration]);
  const lastStepBeforeReview = useMemo(() => currentStepInUserRegistration === 2, [currentStepInUserRegistration]);
  const showReviewForm = useMemo(() => currentStepInUserRegistration === 3, [currentStepInUserRegistration]);

  return (
    <Modal
      visible={true}
      transparent={true}
      animationType="slide"
      onRequestClose={closeModal}
    >
      <View style={styles.modalOverlay}>
        <FadeInView>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {showReviewForm && (
              <Text style={styles.reviewTitle}>Review Registration</Text>
            )}

            <Formik
              initialValues={{
                avatar: currentRegistrationForm.avatar ? currentRegistrationForm.avatar : userInfo?.avatar ?? '',
                bgThumbnail: currentRegistrationForm.bgThumbnail ? currentRegistrationForm.bgThumbnail : userInfo?.bgThumbnail ?? '',
                username: currentRegistrationForm.username ? currentRegistrationForm.username : userInfo?.username ?? '',
                bio: currentRegistrationForm.bio ? currentRegistrationForm.bio : userInfo?.bio ?? '',
                email: currentRegistrationForm.email ? currentRegistrationForm.email : userInfo?.email ?? '',
                firstName: currentRegistrationForm.firstName ? currentRegistrationForm.firstName : userInfo?.firstName ?? '',
                lastName: currentRegistrationForm.lastName ? currentRegistrationForm.lastName : '',
                dateOfBirth: currentRegistrationForm.dateOfBirth ? currentRegistrationForm.dateOfBirth : userInfo?.dateOfBirth,
                countryOfOrigin: currentRegistrationForm.countryOfOrigin ? currentRegistrationForm.countryOfOrigin : userInfo?.countryOfOrigin ?? '',
                hobbies: currentRegistrationForm.hobbies ? currentRegistrationForm.hobbies : userInfo?.hobbies ?? [],
                maritalStatus: currentRegistrationForm.maritalStatus ? currentRegistrationForm.maritalStatus : userInfo?.maritalStatus ?? "single",
                religion: currentRegistrationForm.religion ? currentRegistrationForm.religion : userInfo?.religion ?? "Prefer Not To Disclose",
                followingUsers: currentRegistrationForm.followingUsers ? currentRegistrationForm.followingUsers : [],
              } as UserRegisterForm}
              onSubmit={async (values, { setSubmitting }) => {
                await completeRegistration(loggedInUserId, values);
                setSubmitting(false);
                closeModal();
              }}
            >
              {(formik) => (
                <View style={styles.formContainer}>
                  <ProfileImagePreview
                    avatar={formik.values.avatar}
                    bgThumbnail={formik.values.bgThumbnail}
                    username={formik.values.username}
                  />

                  {currentStepInUserRegistration === 0 && (
                    <PersonalInfoFormInputs formik={formik} />
                  )}
                  {currentStepInUserRegistration === 1 && (
                    <HobbiesAndOptionalInfoFormInputs formik={formik} />
                  )}
                  {currentStepInUserRegistration === 2 && (
                    <UsersFeed
                      title="Users to Add"
                      loggedInUserId={loggedInUserId}
                      filterKey={FilterKeys.Register}
                      onAddOrFollow={(u: UserItemToDisplay) => {
                        const userFoundIdx = formik.values.followingUsers.findIndex(
                          (userItem) => userItem.user.id === u.user.id
                        );
                        if (userFoundIdx !== -1) {
                          const newFollowingUsersArray = formik.values.followingUsers.slice();
                          newFollowingUsersArray.splice(userFoundIdx, 1);
                          formik.setFieldValue('followingUsers', newFollowingUsersArray);
                        } else {
                          const distinctUsers = Array.from(
                            new Set([...formik.values.followingUsers, u]).values()
                          );
                          formik.setFieldValue('followingUsers', distinctUsers);
                        }
                      }}
                      usersAlreadyAddedOrFollowedByIds={formik.values.followingUsers.map((u) => u.user.id)}
                    />
                  )}

                  {showReviewForm && (
                    <ReviewForm
                      sections={[
                        {
                          title: 'User Personal Info',
                          jsx: (
                            <ReviewUserPersonalInfo
                              email={formik.values.email}
                              username={formik.values.username}
                              firstName={formik.values.firstName}
                              lastName={formik.values.lastName}
                              avatar={formik.values.avatar}
                              bgThumbnail={formik.values.bgThumbnail}
                              dateOfBirth={formik.values.dateOfBirth}
                            />
                          ),
                        },
                        {
                          title: 'Hobbies and Other Info',
                          jsx: (
                            <ReviewUserHobbiesAndOtherInfo
                              countryOfOrigin={formik.values.countryOfOrigin ?? ''}
                              hobbies={formik.values.hobbies ?? []}
                              maritalStatus={formik.values.maritalStatus ?? ''}
                              religion={formik.values.religion ?? ''}
                            />
                          ),
                        },
                        {
                          title: 'Users Followed',
                          jsx: (
                            <ReviewUsersAdded
                              usersAdded={formik.values.followingUsers}
                            />
                          ),
                        },
                      ]}
                      type={CommonUpsertBoxTypes.Register}
                      hideTitle={true}
                    />
                  )}

                  <View style={styles.navigationButtons}>
                    {currentStep > 0 && (
                      <TouchableOpacity
                        onPress={() => setCurrentStep(currentStep === 0 ? 0 : currentStep - 1, formik.values)}
                        style={styles.backButton}
                      >
                        <Text style={styles.backButtonText}>Back</Text>
                      </TouchableOpacity>
                    )}

                    {showReviewForm ? (
                      <TouchableOpacity
                        onPress={() => formik.handleSubmit()}
                        disabled={Object.values(formik.errors).some((v) => !!v) || loadingRegistration}
                        style={[styles.nextButton, (Object.values(formik.errors).some((v) => !!v) || loadingRegistration) && styles.disabledButton]}
                      >
                        {loadingRegistration ? (
                          <ActivityIndicator color="#ffffff" />
                        ) : (
                          <Text style={styles.nextButtonText}>Submit</Text>
                        )}
                      </TouchableOpacity>
                    ) : lastStepBeforeReview ? (
                      <TouchableOpacity
                        onPress={() => setCurrentStep(currentStep + 1, formik.values)}
                        disabled={Object.values(formik.errors).some((v) => !!v)}
                        style={[styles.nextButton, Object.values(formik.errors).some((v) => !!v) && styles.disabledButton]}
                      >
                        <Text style={styles.nextButtonText}>Review</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        onPress={() => setCurrentStep(currentStep + 1, formik.values)}
                        disabled={Object.values(formik.errors).some((v) => !!v)}
                        style={[styles.nextButton, Object.values(formik.errors).some((v) => !!v) && styles.disabledButton]}
                      >
                        <Text style={styles.nextButtonText}>Next</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              )}
            </Formik>
          </ScrollView>
        </FadeInView>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative'
  },
  loginModalContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    width: '80%',
    maxWidth: 400,
  },
  registerModalContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    width: '90%',
    maxWidth: 500,
    maxHeight: '80%',
  },
  scrollContent: {
    flexGrow: 1,
  },
  loginTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  reviewTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
    padding: 16,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: '#f9fafb',
  },
  socialIcon: {
    width: 24,
    height: 24,
    marginRight: 12,
  },
  socialButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  formContainer: {
    flex: 1,
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    gap: 12,
  },
  backButton: {
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  backButtonText: {
    color: '#374151',
    fontWeight: 'bold',
    fontSize: 16,
  },
  nextButton: {
    backgroundColor: '#00ADED', // maydan color
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    flex: 1,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.4,
  },
  nextButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default LoginModal;