import React, { useCallback, useContext, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { FilterKeys, useStore } from '@stores/index';
import { loadData } from '@utils/mobx';
import agent from '@utils/common';
import { PostRecord } from 'typings.d';
import { defaultSearchParams } from '@utils/format';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import uuid from 'react-native-uuid';
import { observer } from 'mobx-react-lite';

interface Props {
  filterKey: FilterKeys;
}

function PostBox({ filterKey }: Props) {
  const { authStore, feedStore, listFeedStore, communityFeedStore } = useStore();
  const { currentSessionUser } = authStore;
  const [input, setInput] = useState<string>('');
  const [image, setImage] = useState<string>('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const storeToUse = useMemo(() => {
    if (filterKey == FilterKeys.Lists) return listFeedStore;
    else if (filterKey == FilterKeys.Community) return communityFeedStore;
    else return feedStore;
  }, [filterKey]);

  const { setSearchQry } = storeToUse;

  const handleUploadImage = useCallback(async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Permission required', 'Please allow access to your photos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setImage(asset.uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  }, []);

  const postNewPost = async () => {
    const postInfo: PostRecord = {
      id: uuid.v4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      _rev: '',
      _type: 'post',
      blockTweet: true,
      text: input,
      image: image,
      userId: currentSessionUser?.id,
      tags: hashtags ?? [],
    };

    await agent.postApiClient.addPost(postInfo);
    setSearchQry(defaultSearchParams.search_term);
    await loadData(storeToUse);

    Alert.alert('Success', 'Post Posted 🚀');
  };

  const handleSubmit = useCallback(async () => {
    setSubmitting(true);
    try {
      await postNewPost();
      setInput('');
      setImage('');
      setHashtags([]);
    } catch (error: any) {
      console.log('Error posting data:', error);
      Alert.alert('Error', 'Failed to post');
    } finally {
      setSubmitting(false);
    }
  }, [input, image, hashtags]);

  const handleInputChange = useCallback((text: string) => {
    const hashtagMatches = text.match(/#[\w\-_]+/g) || [];
    setInput(text);
    setHashtags(Array.from(new Set(hashtagMatches)));
  }, []);

  const buttonText = useMemo(
    () => (filterKey === FilterKeys.Lists ? 'Create New List' : 'Post'),
    [filterKey]
  );

  const inputPlaceholder = useMemo(
    () => (filterKey === FilterKeys.Lists ? 'New List...' : "What's Happening"),
    [filterKey]
  );

  return (
    <View style={{ flexDirection: 'row', padding: 20, backgroundColor: '#000' }}>
      <Image
        style={{ width: 56, height: 56, borderRadius: 28, marginTop: 16 }}
        source={{ uri: currentSessionUser?.avatar ?? '' }}
      />
      
      <View style={{ flex: 1, marginLeft: 8 }}>
        <ScrollView>
          <TextInput
            value={input}
            onChangeText={handleInputChange}
            placeholder={inputPlaceholder}
            placeholderTextColor="#666"
            multiline
            style={{
              minHeight: 96,
              fontSize: 20,
              color: 'white',
              backgroundColor: '#000',
              padding: 20,
              textAlignVertical: 'top',
            }}
          />
          
          {image && (
            <View style={{ marginTop: 10, position: 'relative' }}>
              <TouchableOpacity
                onPress={() => setImage('')}
                style={{
                  position: 'absolute',
                  left: 8,
                  top: 8,
                  zIndex: 10,
                  backgroundColor: 'red',
                  borderRadius: 20,
                  padding: 8,
                }}
              >
                <Ionicons name="close" size={20} color="white" />
              </TouchableOpacity>
              <Image
                style={{
                  height: 160,
                  width: '100%',
                  borderRadius: 12,
                  marginTop: 10,
                }}
                source={{ uri: image }}
                resizeMode="contain"
              />
            </View>
          )}
          
          {hashtags.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
              {hashtags.map((tag, index) => (
                <View
                  key={index}
                  style={{
                    backgroundColor: '#e0f2fe',
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 4,
                  }}
                >
                  <Text style={{ color: '#0369a1', fontSize: 12 }}>{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
          <View style={{ flex: 1, flexDirection: 'row', gap: 16 }}>
            <TouchableOpacity onPress={handleUploadImage}>
              <MaterialIcons name="photo-library" size={24} color="#maydan" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={!input || submitting}
            style={{
              borderRadius: 25,
              backgroundColor: '#maydan',
              paddingHorizontal: 20,
              paddingVertical: 8,
              opacity: (!input || submitting) ? 0.4 : 1,
            }}
          >
            {submitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={{ color: 'white', fontWeight: 'bold' }}>{buttonText}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export default observer(PostBox);