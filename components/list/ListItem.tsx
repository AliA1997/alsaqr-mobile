import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  GestureResponderEvent,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Entypo from '@expo/vector-icons/Entypo';
import type { ListToDisplay } from 'typings.d';
import agent from '@utils/common';
import { useStore } from '@stores/index';
import MoreSection from '../common/MoreSection';

interface Props {
  listToDisplay: ListToDisplay;
  onlyDisplay?: boolean;
}

function ListItemComponent({ listToDisplay, onlyDisplay }: Props) {
  const navigation = useNavigation();
  const { authStore, modalStore, listFeedStore } = useStore();
  const { currentSessionUser } = authStore;
  const { closeModal, showModal } = modalStore;
  const { deleteList, loadingInitial } = listFeedStore;

  const [isAlreadySaved, setIsAlreadySaved] = useState<boolean>(false);
  const [imageLoading, setImageLoading] = useState<boolean>(true);

  const initiallyBooleanValues = useRef<{
    alreadySaved: boolean;
    commented: boolean;
  }>({
    alreadySaved: false,
    commented: false,
  });

  const listInfo = listToDisplay.list;
  const founder = listToDisplay.savedBy;

  const checkUserIsLoggedInBeforeUpdatingList = async (callback: () => Promise<void>) => {
    // if (!currentSessionUser) 
    //   return showModal(<LoginModal />);
    await callback();
  };

  useLayoutEffect(() => {
    if (currentSessionUser) {
      const savedLists: any[] = [];
      const listAlreadySaved =
        savedLists?.some((listSavedById: string) => listSavedById === listToDisplay.list.id) ?? false;

      initiallyBooleanValues.current = {
        alreadySaved: listAlreadySaved,
        commented: false,
      };
      setIsAlreadySaved(listAlreadySaved);
    }
  }, [currentSessionUser]);

  const navigateToTweetUser = (username: string) => {
    // navigation.navigate('UserProfile', { username });
  };

  const navigateToList = () => {
    // navigation.navigate('ListDetail', { listId: listInfo.id });
  };

  const onIsAlreadySaved = async () => {
    const beforeUpdate = isAlreadySaved;
    try {
      await checkUserIsLoggedInBeforeUpdatingList(async () => {
        setIsAlreadySaved(!isAlreadySaved);
        await agent.mutatePostApiClient.likePost({
          statusId: listToDisplay.list.id,
          userId: userId!,
          liked: isAlreadySaved
        });
      });
    } catch {
      setIsAlreadySaved(beforeUpdate);
    }
  };

  const userId = useMemo(() => currentSessionUser ? currentSessionUser.id : "", [currentSessionUser]);

  const moreOptions = useMemo(() => {
    const defaultOpts:{
      onPress: (event: GestureResponderEvent) => void;
      title: string;
      Icon: React.ComponentType<any>;
    }[] | undefined = [];

    if (listInfo.userId === currentSessionUser?.id) {
      defaultOpts.push({
        title: 'Delete Your List',
        Icon: () => <Entypo name="trash" size={24} color="red" />,
        onPress: (event: GestureResponderEvent) => {
          // showModal(
          //   <ConfirmModal
          //     title="Delete this List"
          //     onClose={() => closeModal()}
          //     onConfirm={async () => {
          //       await deleteList(listInfo.userId, listInfo.id);
          //       closeModal();
          //     }}
          //     message="Are you sure you want to delete this list forever?"
          //   />
          // )
        },
        // icon: 'trash',
      });
    }

    return defaultOpts;
  }, [listInfo.id]);

  const handleImagePress = (e: GestureResponderEvent, callback: () => void) => {
    e.stopPropagation();
    callback();
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{ uri: listInfo.bannerImage }}
        style={styles.backgroundImage}
        resizeMode="cover"
        onLoadStart={() => setImageLoading(true)}
        onLoadEnd={() => setImageLoading(false)}
      >
        {imageLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#ffffff" />
          </View>
        )}
        
        <View style={styles.overlay} />
        
        <View style={styles.contentContainer}>
          <View style={styles.header}>
            <TouchableOpacity 
              onPress={(e) => handleImagePress(e, () => navigateToTweetUser(founder.username))}
            >
              <Image
                style={styles.avatar}
                source={{ uri: founder.avatar }}
                resizeMode="cover"
              />
            </TouchableOpacity>
            
            {userId === listInfo.listCreator && (
              <Text style={styles.verifiedIcon}>✓</Text>
            )}
            
            <TouchableOpacity 
              onPress={(e) => handleImagePress(e, () => navigateToTweetUser(founder.username))}
            >
              <Text style={styles.username}>{founder.username}</Text>
            </TouchableOpacity>
            
            <Text style={styles.usernameHandle}>
              @{founder.username ? founder.username.replace(/\s+/g, "") : ""}
            </Text>
            
            {moreOptions.length > 0 && (
              <MoreSection moreOptions={moreOptions} />
            )}
          </View>

          <TouchableOpacity 
            onPress={navigateToList}
            style={styles.listNameContainer}
          >
            <Text style={styles.listName}>{listInfo.name}</Text>
          </TouchableOpacity>
        </View>

        {!onlyDisplay && (
          <View style={styles.actionsContainer}>
            <View style={styles.actionsBackground}>
              <TouchableOpacity 
                onPress={onIsAlreadySaved}
                style={styles.saveButton}
              >
                <Text style={[
                  styles.saveIcon,
                  isAlreadySaved && styles.savedIcon
                ]}>
                  {isAlreadySaved ? '✓' : '⬇️'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
    borderRadius: 12,
    overflow: 'hidden',
    height: 136, // 8.5rem equivalent
    width: 300, // 30rem equivalent for mobile
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  contentContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 8,
  },
  verifiedIcon: {
    color: '#00ADED',
    fontSize: 16,
    marginRight: 4,
  },
  username: {
    fontWeight: 'bold',
    color: 'white',
    marginRight: 4,
  },
  usernameHandle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
  },
  listNameContainer: {
    zIndex: 10,
  },
  listName: {
    color: 'white',
    fontSize: 24,
    fontWeight: '600',
  },
  actionsContainer: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    zIndex: 10,
  },
  actionsBackground: {
    backgroundColor: 'rgba(243, 244, 246, 1)', // gray-100 equivalent
    padding: 8,
    borderRadius: 20,
    flexDirection: 'row',
    gap: 8,
  },
  saveButton: {
    padding: 4,
  },
  saveIcon: {
    fontSize: 12,
    color: '#1f2937', // gray-900 equivalent
  },
  savedIcon: {
    color: '#00ADED', // maydan color equivalent
  },
});

export default ListItemComponent;