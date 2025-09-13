import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { FormikProps } from 'formik';
import * as ImagePicker from 'expo-image-picker';

// Assuming these components are already converted to React Native
import { MyInput, FileUploadInput, MyDatePicker } from './Inputs';
import { MultiSelect } from './MultiSelect';
import { RadioCard } from './RadioBoxes';
import { Select } from './Select';
import {
  HOBBIES_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  RELIGION_OPTIONS,
} from '@utils/constants';
import { COUNTRY_OPTIONS } from '@utils/countriesOptions';

interface PersonalInfoFormInputsProps {
  formik: FormikProps<any>;
}

export const PersonalInfoFormInputs = observer(({ formik }: PersonalInfoFormInputsProps) => {
  const handleFileChange = useCallback(
    async (fieldName: string) => {
      try {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        
        if (permissionResult.granted === false) {
          alert('Permission to access camera roll is required!');
          return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: fieldName === 'avatar' ? [1, 1] : [4, 3],
          quality: 0.8,
          base64: true,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
          const asset = result.assets[0];
          const base64Image = `data:${asset.type};base64,${asset.base64}`;
          formik.setFieldValue(fieldName, base64Image);
        }
      } catch (error) {
        console.error('Error picking image:', error);
      }
    },
    [formik]
  );

  const renderImagePreview = (fieldName: string, value: string) => {
    if (!value) return null;

    return (
      <View style={styles.imagePreviewContainer}>
        <Image source={{ uri: value }} style={styles.imagePreview} />
        <TouchableOpacity
          style={styles.removeImageButton}
          onPress={() => formik.setFieldValue(fieldName, '')}
        >
          <Text style={styles.removeImageText}>×</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.inputGroup}>
        <MyInput
          prefix='@'
          name='username'
          label="Username"
          placeholder="Your @username"
          style={styles.input}
          formik={formik}
        />
      </View>

      <MyInput
        name='bio'
        label="Your Introduction to Others"
        placeholder="Provide a proper introduction"
        multiline
        numberOfLines={3}
        style={[styles.input, styles.textArea]}
        formik={formik}
      />

      <View style={styles.row}>
        <View style={styles.flex1}>
          <MyInput
            name="firstName"
            label="First Name"
            placeholder="Your first name"
            style={styles.input}
            formik={formik}
          />
        </View>
        <View style={styles.spacer} />
        <View style={styles.flex1}>
          <MyInput
            name="lastName"
            label="Last Name"
            placeholder="Your last name"
            style={styles.input}
            formik={formik}
          />
        </View>
      </View>

      <View style={styles.fileUploadContainer}>
        <Text style={styles.label}>Avatar</Text>
        <TouchableOpacity
          style={styles.uploadButton}
          onPress={() => handleFileChange('avatar')}
        >
          <Text style={styles.uploadButtonText}>Choose Avatar</Text>
        </TouchableOpacity>
        {renderImagePreview('avatar', formik.values.avatar)}
      </View>

      <View style={styles.fileUploadContainer}>
        <Text style={styles.label}>Profile Background</Text>
        <TouchableOpacity
          style={styles.uploadButton}
          onPress={() => handleFileChange('bgThumbnail')}
        >
          <Text style={styles.uploadButtonText}>Choose Background</Text>
        </TouchableOpacity>
        {renderImagePreview('bgThumbnail', formik.values.bgThumbnail)}
      </View>

      <MyDatePicker
        name="dateOfBirth"
        label="Date of Birth"
        placeholder="Select date of birth"
        style={styles.input}
        formik={formik}
      />
    </ScrollView>
  );
});

interface HobbiesAndOptionalInfoFormInputsProps {
  formik: FormikProps<any>;
}

export const HobbiesAndOptionalInfoFormInputs = observer(({ formik }: HobbiesAndOptionalInfoFormInputsProps) => {
  return (
    <ScrollView style={styles.container}>
      <Select
        name="countryOfOrigin"
        label="Country of Origin"
        placeholder="Select a Country"
        options={COUNTRY_OPTIONS}
        style={styles.input}
        formik={formik}
      />

      <MultiSelect
        name="hobbies"
        label="Hobbies"
        placeholder="Select Hobbies"
        options={HOBBIES_OPTIONS}
      />

      <View style={styles.radioGroup}>
        <Text style={styles.label}>Marital Status:</Text>
        <View style={styles.radioGrid}>
          {MARITAL_STATUS_OPTIONS.map((option) => (
            <RadioCard
              key={option.value}
              name="maritalStatus"
              value={option.value}
              label={option.label}
              description={option.description}
              formik={formik}
              style={styles.radioCard}
            />
          ))}
        </View>
      </View>

      <Select
        name="religion"
        label="Religion"
        placeholder="Select a Religion"
        options={RELIGION_OPTIONS}
        style={styles.input}
        formik={formik}
      />
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  flex1: {
    flex: 1,
  },
  spacer: {
    width: 16,
  },
  fileUploadContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#374151',
  },
  uploadButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  uploadButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  imagePreviewContainer: {
    marginTop: 12,
    position: 'relative',
    alignItems: 'center',
  },
  imagePreview: {
    width: 100,
    height: 100,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#ef4444',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeImageText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  radioGroup: {
    marginBottom: 20,
  },
  radioGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  radioCard: {
    width: '48%',
    marginBottom: 12,
  },
});