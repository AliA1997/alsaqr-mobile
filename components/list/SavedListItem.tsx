import React, { useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useStore } from '@stores/index';
import { ListItemToDisplay } from 'models/list';
import PostComponent from '@components/posts/Post';
import UserItemComponent from '@components/users/UserItem';
import CommunityDiscussionItemComponent from '@components/community/CommunityDiscussionItem';
import { CommunityDiscussionToDisplay } from 'models/community';
import CommunityItemComponent from '@components/community/CommunityItem';
import { convertDateToDisplay } from '@utils/format';
import { TagOrLabel } from '@components/common/Titles';
import { ConfirmModal } from '@components/common/Modal';
import { Ionicons } from '@expo/vector-icons';
import { CommunityToDisplay, PostToDisplay, UserItemToDisplay } from 'typings.d';

interface Props {
  savedListItemToDisplay: ListItemToDisplay;
}

function SavedListItem({ savedListItemToDisplay }: Props) {
  const navigation = useNavigation();
  const { authStore, listFeedStore, modalStore } = useStore();
  const { showModal, closeModal } = modalStore;
  const { loadingUpsert, deleteSavedListItem, loadSavedListItems, listInfoForSavedListItems } = listFeedStore;

  const navigateToRelatedEntity = () => {
    const baseUrl = process.env.EXPO_PUBLIC_BASE_URL;
    
    if (savedListItemToDisplay.label === "Post") {
      const post = (savedListItemToDisplay.relatedEntity as PostToDisplay).post;
      Linking.openURL(`${baseUrl}/status/${post.id}`);
    } else if (savedListItemToDisplay.label === "User") {
      const user = (savedListItemToDisplay.relatedEntity as UserItemToDisplay).user;
      Linking.openURL(`${baseUrl}/users/${user.username}`);
    } else if (savedListItemToDisplay.label === "Community") {
      const community = (savedListItemToDisplay.relatedEntity as CommunityToDisplay).community;
      Linking.openURL(`${baseUrl}/communities/${community.id}`);
    } else if (savedListItemToDisplay.label === "Community Discussion") {
      const cmtyDisc = (savedListItemToDisplay.relatedEntity as CommunityDiscussionToDisplay).communityDiscussion;
      Linking.openURL(`${baseUrl}/communities/${cmtyDisc.communityId}/${cmtyDisc.id}`);
    }
  };

  const RelatedEntityNode = () => {
    if (savedListItemToDisplay.label === "Post") {
      return <PostComponent onlyDisplay={true} postToDisplay={savedListItemToDisplay.relatedEntity as PostToDisplay} />;
    } else if (savedListItemToDisplay.label === "User") {
      return (
        <UserItemComponent
          userItemToDisplay={savedListItemToDisplay.relatedEntity as UserItemToDisplay}
          usersAlreadyFollowedOrAddedIds={[]}
          loggedInUserId={authStore.currentSessionUser?.id ?? ''}
          canAddOrFollow={false}
          onModal={true}
          justDisplay={true}
        />
      );
    } else if (savedListItemToDisplay.label === "Community") {
      return (
        <CommunityItemComponent
          community={{ community: savedListItemToDisplay.relatedEntity } as CommunityToDisplay}
        />
      );
    } else if (savedListItemToDisplay.label === "Community Discussion") {
      return (
        <CommunityDiscussionItemComponent
          communityDiscussionToDisplay={savedListItemToDisplay.relatedEntity as CommunityDiscussionToDisplay}
        />
      );
    } else {
      return <Text>{JSON.stringify(savedListItemToDisplay.relatedEntity)}</Text>;
    }
  };

  const labelColor = useMemo(() => {
    if (savedListItemToDisplay.label === "Post") return "postGradient";
    else if (savedListItemToDisplay.label === "User") return "userGradient";
    else if (savedListItemToDisplay.label === "Community") return "communityGradient";
    else if (savedListItemToDisplay.label === "Community Discussion") return "communityDiscussionGradient";
    else if (savedListItemToDisplay.label === "Community Discussion Message") return "communityDiscussionMessageGradient";
    return "defaultSavedItemGradient";
  }, [savedListItemToDisplay]);

  const handleRemove = () => {
    showModal(
      <ConfirmModal
        visible={true}
        title="Are you sure?"
        confirmMessage=""
        onConfirm={async () => {
          await deleteSavedListItem(
            authStore.currentSessionUser?.id!,
            savedListItemToDisplay.listItem?.listId!,
            savedListItemToDisplay.listItem?.id
          );
          closeModal();
          await loadSavedListItems(
            authStore.currentSessionUser?.id!,
            listInfoForSavedListItems.id!
          );
        }}
        declineButtonText="Cancel"
        confirmButtonText="Remove"
        onClose={() => closeModal()}
      >
        <RelatedEntityNode />
        <Text style={styles.confirmText}>
          {`Are you sure you want to remove this from your list named ${listInfoForSavedListItems.name}?`}
        </Text>
      </ConfirmModal>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.savedText}>
          Saved{" "}
          {/* <TimeAgo
            style={styles.timeAgo}
            date={convertDateToDisplay(savedListItemToDisplay.listItem.savedAt)}
          /> */}
        </Text>

        <TagOrLabel
          color={labelColor}
          size="md"
          style={styles.label}
        >
          {savedListItemToDisplay.label}
        </TagOrLabel>
      </View>

      <View style={styles.content}>
        <TouchableOpacity 
          style={styles.overlayTouchable}
          onPress={navigateToRelatedEntity}
          activeOpacity={0.8}
        >
          <RelatedEntityNode />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        disabled={loadingUpsert}
        style={[
          styles.removeButton,
          loadingUpsert && styles.disabledButton
        ]}
        onPress={handleRemove}
      >
        {loadingUpsert ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.removeButtonText}>Remove</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    flexDirection: 'column',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f3f4f6',
    padding: 20,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  savedText: {
    fontSize: 14,
    color: '#6b7280',
  },
  timeAgo: {
    fontSize: 14,
    color: '#6b7280',
  },
  label: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  content: {
    position: 'relative',
    marginBottom: 16,
  },
  overlayTouchable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    zIndex: 10,
  },
  removeButton: {
    borderRadius: 25,
    backgroundColor: '#maydan', // Replace with your brand color
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignSelf: 'center',
    minWidth: 192,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.4,
  },
  removeButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  confirmText: {
    marginVertical: 8,
    fontSize: 16,
    color: '#fff',
  },
});

export default SavedListItem;