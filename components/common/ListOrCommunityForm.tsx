import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { FieldHelperProps } from 'formik';
import { observer } from 'mobx-react-lite';
import { CommonUpsertBoxTypes } from 'typings.d';
import { useStore } from '@stores/index';
import { TAG_OPTIONS } from '@utils/tagOptions';
import { MyInput } from './Inputs';
import { RadioCard } from './RadioBoxes';
import { MultiSelect } from './MultiSelect';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';

interface Props {
  type: CommonUpsertBoxTypes;
}

const options = [
  {
    value: 'public',
    label: 'Public',
    description: 'Anyone can join, will not be notified when someone joins',
  },
  {
    value: 'private',
    label: 'Private',
    description: 'Anyone can join, but whenever someone join\'s you will get notified',
  },
];

export const ListOrCommunityFormInputs = observer(({ type }: Props) => {
  const { authStore } = useStore();
  const { currentSessionUser } = authStore;

  const handleFileChange = useCallback(async (helpers: FieldHelperProps<any>) => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Permission required', 'Please allow access to your photos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: type === CommonUpsertBoxTypes.Community ? [1, 1] : [4, 3],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        helpers.setValue(asset.uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  }, [type]);

  const namePlaceholder = useMemo(() => {
    if (type === CommonUpsertBoxTypes.Community) return 'New Community';
    else if (type === CommonUpsertBoxTypes.CommunityDiscussion) return 'New Community Discussion';
    else return 'New List';
  }, [type]);

  const fileUploadLabel = useMemo(() => 
    type === CommonUpsertBoxTypes.Community ? 'Avatar' : 'Banner Image', 
    [type]
  );
    
  const tagsLabel = useMemo(() => {
    if (type === CommonUpsertBoxTypes.Community || type === CommonUpsertBoxTypes.UpdateCommunity)
      return "Select Hashtags associated with Community";
    else if (type === CommonUpsertBoxTypes.CommunityDiscussion)
      return "Select Hashtags associated with the Discussion";
    else
      return "Select Hashtags associated with List";
  }, [type]);
    
  const hideFileUpload = useMemo(() => 
    ![CommonUpsertBoxTypes.Community, CommonUpsertBoxTypes.UpdateCommunity, CommonUpsertBoxTypes.List]
      .some(l => l === type), 
    [type]
  );

  const showVisibilityOptions = useMemo(() => 
    !(type === CommonUpsertBoxTypes.List), 
    [type]
  );

  return (
    <View style={styles.container}>
      <MyInput
        name="name"
        placeholder={namePlaceholder}
        style={styles.input}
      />
      
      {!hideFileUpload && (
        <TouchableOpacity
          style={styles.fileUploadButton}
          onPress={() => handleFileChange}
        >
          <Text style={styles.fileUploadText}>
            {fileUploadLabel}
          </Text>
        </TouchableOpacity>
      )}
      
      {showVisibilityOptions && (
        <View style={styles.visibilitySection}>
          <Text style={styles.sectionTitle}>
            Visibility Status
          </Text>

          <View style={styles.radioGrid}>
            {options.map((option) => (
              <RadioCard
                key={option.value}
                name="isPrivate"
                value={option.value}
                label={option.label}
                description={option.description}
              />
            ))}
          </View>
        </View>
      )}

      <MultiSelect
        name="tags"
        label={tagsLabel}
        placeholder="Select Hashtags"
        options={TAG_OPTIONS}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  input: {
    marginBottom: 16,
  },
  fileUploadButton: {
    backgroundColor: '#f0f0f0',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  fileUploadText: {
    color: '#666',
    fontSize: 16,
  },
  visibilitySection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  radioGrid: {
    gap: 12,
  },
});

export default ListOrCommunityFormInputs;