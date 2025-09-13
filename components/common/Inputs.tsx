import React from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  StyleProp, 
  ViewStyle, 
  TextStyle,
  TouchableOpacity,
  Platform,
  Alert
} from 'react-native';
import { useField, FieldHookConfig, FieldHelperProps } from 'formik';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
// Note: For date picker, you might want to use @react-native-community/datetimepicker

type MyInputProps = {
  label?: string;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  prefix?: string;
} & FieldHookConfig<string>;

export function MyInput({ label, prefix, disabled, style, inputStyle, ...props }: MyInputProps) {
  const [field, meta] = useField(props.name);

  return (
    <View style={[styles.inputContainer, style]}>
      {label && (
        <Text style={styles.label}>
          {label}
        </Text>
      )}
      <View style={[styles.inputWrapper, prefix && styles.inputWithPrefix]}>
        {prefix && (
          <View style={styles.prefixContainer}>
            <Text style={styles.prefixText}>{prefix}</Text>
          </View>
        )}
        <TextInput
          {...field}
          onChangeText={field.onChange(props.name)}
          onBlur={field.onBlur(props.name)}
          value={field.value}
          placeholder={props.placeholder}
          placeholderTextColor="#9CA3AF"
          style={[
            styles.input,
            prefix && styles.inputWithPrefixPadding,
            meta.touched && meta.error && styles.inputError,
            inputStyle
          ]}
          editable={!disabled}
          selectTextOnFocus={!disabled}
        />
      </View>
      {meta.touched && meta.error ? (
        <Text style={styles.errorText}>{meta.error}</Text>
      ) : null}
    </View>
  );
}

type FileUploadInputProps = {
  label?: string;
  handleFileChange: (fileInfo: any, helpers: FieldHelperProps<any>) => void;
  fileType?: 'image' | 'document' | 'any';
} & FieldHookConfig<any>;

export function FileUploadInput({ label, handleFileChange, fileType = 'document', ...props }: FileUploadInputProps) {
  const [field, meta, helpers] = useField(props);

  const pickFile = async () => {
    try {
      let result;
      
      if (fileType === 'image') {
        // Request permissions
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission required', 'Sorry, we need camera roll permissions to make this work!');
          return;
        }

        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
          handleFileChange(result.assets[0], helpers);
        }
      } else {
        result = await DocumentPicker.getDocumentAsync({
          type: fileType === 'any' ? '*' : '*/*',
        });

        if (result.assets?.length) {
          handleFileChange(result, helpers);
        }
      }
    } catch (error) {
      console.error('Error picking file:', error);
      Alert.alert('Error', 'Failed to pick file');
    }
  };

  return (
    <View style={styles.fileUploadContainer}>
      {label && (
        <Text style={styles.label}>
          {label}
        </Text>
      )}
      <TouchableOpacity
        onPress={pickFile}
        style={[
          styles.fileUploadButton,
          meta.touched && meta.error && styles.inputError
        ]}
      >
        <Text style={styles.fileUploadButtonText}>
          {field.value?.name || 'Choose file'}
        </Text>
      </TouchableOpacity>
      {meta.touched && meta.error ? (
        <Text style={styles.errorText}>{meta.error}</Text>
      ) : null}
      {field.value?.name && (
        <Text style={styles.fileNameText}>Selected: {field.value.name}</Text>
      )}
    </View>
  );
}

// Optional: Date Picker component (you'll need to install additional packages)
import DateTimePicker from '@react-native-community/datetimepicker';

type MyDatePickerProps = {
  label?: string;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
} & FieldHookConfig<Date>;

export function MyDatePicker({ label, ...props }: MyDatePickerProps) {
  const [field, meta, helpers] = useField(props.name);
  const [showDatePicker, setShowDatePicker] = React.useState(false);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      helpers.setValue(selectedDate);
    }
  };

  return (
    <View style={styles.inputContainer}>
      {label && (
        <Text style={styles.label}>
          {label}
        </Text>
      )}
      <TouchableOpacity
        onPress={() => setShowDatePicker(true)}
        style={[
          styles.input,
          styles.datePickerInput,
          meta.touched && meta.error && styles.inputError
        ]}
      >
        <Text style={field.value ? styles.dateText : styles.placeholderText}>
          {field.value ? field.value.toLocaleDateString() : props.placeholder || 'Select date'}
        </Text>
      </TouchableOpacity>
      {showDatePicker && (
        <DateTimePicker
          value={field.value || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
        />
      )}
      {meta.touched && meta.error ? (
        <Text style={styles.errorText}>{meta.error}</Text>
      ) : null}
    </View>
  );
}


const styles = StyleSheet.create({
  inputContainer: {
    width: '100%',
    marginBottom: 16,
  },
  fileUploadContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#374151', // text-gray-700 equivalent
  },
  inputWrapper: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputWithPrefix: {
    position: 'relative',
  },
  prefixContainer: {
    position: 'absolute',
    left: 0,
    height: '100%',
    backgroundColor: '#F3F4F6', // bg-gray-100
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRightWidth: 2,
    borderRightColor: '#E5E7EB',
    justifyContent: 'center',
    zIndex: 1,
  },
  prefixText: {
    fontSize: 18, // text-lg
  },
  input: {
    height: 48, // h-12
    width: '100%',
    fontSize: 18, // text-lg
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB', // border-gray-300
    borderRadius: 6,
    backgroundColor: '#FFFFFF', // white background
    // Dark mode would need theme context: dark:bg-[#000000]
  },
  inputWithPrefixPadding: {
    paddingLeft: 48, // pl-12 equivalent (prefix width + padding)
  },
  inputError: {
    borderColor: '#EF4444', // border-red-500
  },
  errorText: {
    color: '#EF4444', // text-red-500
    fontSize: 14, // text-sm
    marginTop: 4,
  },
  fileUploadButton: {
    height: 48,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 6,
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
  },
  fileUploadButtonText: {
    color: '#374151',
    fontWeight: '600',
  },
  fileNameText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  datePickerInput: {
    justifyContent: 'center',
  },
  dateText: {
    fontSize: 18,
    color: '#000000',
  },
  placeholderText: {
    fontSize: 18,
    color: '#9CA3AF', // placeholder color
  },
});
