import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Keyboard,
  TouchableWithoutFeedback,
  ScrollView,
} from 'react-native';
import { useField } from 'formik';

type Option = {
  value: string;
  label: string;
};

type MultiSelectProps = {
  name: string;
  label?: string;
  placeholder?: string;
  options: Option[];
};

export function MultiSelect({ label, placeholder, options, ...props }: MultiSelectProps) {
  const [field, meta, helpers] = useField<string[]>(props.name);
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const handleInputChange = (text: string) => {
    setInputValue(text);
  };

  const handleKeyPress = ({ nativeEvent }: { nativeEvent: { key: string } }) => {
    if (nativeEvent.key === 'Enter' && inputValue.trim()) {
      const newOption = { value: inputValue, label: inputValue };
      if (!field.value.some(opt => opt === newOption.value)) {
        helpers.setValue([...field.value, newOption.value]);
      }
      setInputValue('');
    }
  };

  const removeOption = (optionToRemove: string) => {
    helpers.setValue(field.value.filter(option => option !== optionToRemove));
  };

  const addOption = (option: Option) => {
    if (!field.value.includes(option.value)) {
      helpers.setValue([...field.value, option.value]);
    }
    setInputValue('');
    Keyboard.dismiss();
  };

  const filteredOptions = options.filter(
    option =>
      option.label.toLowerCase().includes(inputValue.toLowerCase()) &&
      !field.value.includes(option.value)
  );

  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label}>
          {label}
        </Text>
      )}

      <TouchableWithoutFeedback onPress={() => inputRef.current?.focus()}>
        <View style={[
          styles.inputContainer,
          isFocused && styles.inputContainerFocused,
          meta.touched && meta.error && styles.inputContainerError
        ]}>
          <ScrollView 
            horizontal={false} 
            contentContainerStyle={styles.selectedOptionsContainer}
            keyboardShouldPersistTaps="handled"
          >
            {/* Selected options */}
            {field.value.map(selectedValue => {
              const selectedOption = options.find(opt => opt.value === selectedValue) || {
                value: selectedValue,
                label: selectedValue,
              };
              return (
                <View
                  key={selectedValue}
                  style={styles.selectedOption}
                >
                  <Text style={styles.selectedOptionText}>
                    {selectedOption.label}
                  </Text>
                  <TouchableOpacity
                    onPress={() => removeOption(selectedValue)}
                    style={styles.removeButton}
                  >
                    <Text style={styles.removeButtonText}>×</Text>
                  </TouchableOpacity>
                </View>
              );
            })}

            {/* Input for new options */}
            <TextInput
              ref={inputRef}
              value={inputValue}
              onChangeText={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder={placeholder || "Type and press enter..."}
              style={styles.input}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              multiline={false}
              returnKeyType="done"
              onSubmitEditing={() => {
                if (inputValue.trim()) {
                  addOption({ value: inputValue, label: inputValue });
                }
              }}
            />
          </ScrollView>
        </View>
      </TouchableWithoutFeedback>

      {/* Dropdown with suggestions */}
      {isFocused && inputValue && filteredOptions.length > 0 && (
        <View style={styles.dropdown}>
          <FlatList
            data={filteredOptions.slice(0, 6)}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.optionItem}
                onPress={() => addOption(item)}
              >
                <Text style={styles.optionText}>{item.label}</Text>
              </TouchableOpacity>
            )}
            keyboardShouldPersistTaps="always"
          />
        </View>
      )}

      {meta.touched && meta.error && (
        <Text style={styles.error}>{meta.error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  inputContainer: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    padding: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
  },
  inputContainerFocused: {
    borderColor: '#3b82f6',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  inputContainerError: {
    borderColor: '#ef4444',
  },
  selectedOptionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  selectedOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dbeafe',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 4,
  },
  selectedOptionText: {
    color: '#1e40af',
    fontSize: 14,
    marginRight: 4,
  },
  removeButton: {
    padding: 2,
  },
  removeButtonText: {
    color: '#3b82f6',
    fontSize: 16,
    fontWeight: 'bold',
  },
  input: {
    flex: 1,
    minWidth: 100,
    fontSize: 16,
    color: '#000000',
    minHeight: 32,
    padding: 0,
    margin: 0,
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    marginTop: 4,
    maxHeight: 200,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  optionItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  optionText: {
    fontSize: 16,
    color: '#374151',
  },
  error: {
    color: '#ef4444',
    fontSize: 14,
    marginTop: 4,
  },
});

// Dark mode support would need to be handled through a theme context
// You can add dark mode styles conditionally based on your app's theme