import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  GestureResponderEvent,
} from 'react-native';
import { useField, FieldHookConfig } from 'formik';

type Option = {
  value: string;
  label: string;
};

type SelectProps = FieldHookConfig<string> & {
  label?: string;
  placeholder?: string;
  options: Option[];
  style?: any;
};

export function Select({ label, placeholder, options, style, ...props }: SelectProps) {
  const [field, meta, helpers] = useField<string>(props);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [selectedOption, setSelectedOption] = React.useState<Option | null>(null);

  React.useEffect(() => {
    // Set initial selected option based on field value
    if (field.value) {
      const option = options.find((opt: any) => opt.value === field.value);
      if (option) {
        setSelectedOption(option);
      }
    }
  }, [field.value, options]);

  const handleSelect = (option: Option) => {
    helpers.setValue(option.value);
    helpers.setTouched(true);
    setSelectedOption(option);
    setModalVisible(false);
  };

  const handlePress = () => {
    setModalVisible(true);
  };

  const renderOption = ({ item }: { item: Option }) => (
    <TouchableOpacity
      style={[
        styles.option,
        selectedOption?.value === item.value && styles.selectedOption
      ]}
      onPress={() => handleSelect(item)}
    >
      <Text style={[
        styles.optionText,
        selectedOption?.value === item.value && styles.selectedOptionText
      ]}>
        {item.label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text style={styles.label}>
          {label}
        </Text>
      )}

      <TouchableOpacity
        style={[
          styles.select,
          meta.touched && meta.error ? styles.errorBorder : styles.defaultBorder,
          style,
        ]}
        onPress={handlePress}
      >
        <Text style={[
          styles.selectText,
          !selectedOption && styles.placeholderText
        ]}>
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>

      {meta.touched && meta.error && (
        <Text style={styles.errorText}>{meta.error}</Text>
      )}

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label || 'Select an option'}</Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={renderOption}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No options available</Text>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    color: '#000',
  },
  select: {
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
  },
  selectText: {
    fontSize: 16,
    color: '#000',
    flex: 1,
  },
  placeholderText: {
    color: '#6b7280',
    fontSize: 16,
  },
  arrow: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 8,
  },
  defaultBorder: {
    borderColor: '#d1d5db',
  },
  errorBorder: {
    borderColor: '#ef4444',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    fontSize: 18,
    color: '#6b7280',
  },
  option: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  selectedOption: {
    backgroundColor: '#f3f4f6',
  },
  optionText: {
    fontSize: 16,
    color: '#000',
  },
  selectedOptionText: {
    color: '#000',
    fontWeight: '500',
  },
  emptyText: {
    textAlign: 'center',
    padding: 16,
    color: '#6b7280',
    fontSize: 16,
  },
});

export default Select;