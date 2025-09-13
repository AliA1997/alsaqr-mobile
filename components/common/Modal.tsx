import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal as RNModal,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useStore } from '@stores/index';
import { observer } from 'mobx-react-lite';

interface ModalBodyProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  headerChildren?: React.ReactNode;
  style?: any;
}

const ModalBody = ({ 
  visible, 
  onClose, 
  headerChildren, 
  children, 
  style 
}: ModalBodyProps) => {
  return (
    <RNModal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.modalOverlay, style]}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.header}>
              {headerChildren ? (
                headerChildren
              ) : (
                <TouchableOpacity
                  onPress={onClose}
                  style={styles.closeButton}
                >
                  <Text style={styles.closeIcon}>×</Text>
                </TouchableOpacity>
              )}
            </View>
            
            <View style={styles.body}>
              {children}
            </View>
          </View>
        </View>
      </View>
    </RNModal>
  );
};

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  confirmMessage: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  declineButtonText: string;
  confirmButtonStyle?: any;
  confirmButtonText: string;
  children?: React.ReactNode;
}

const ConfirmModal = observer(({
  visible,
  title,
  confirmMessage,
  children,
  onClose,
  onConfirm,
  declineButtonText,
  confirmButtonStyle,
  confirmButtonText
}: ConfirmModalProps) => {
  const { feedStore } = useStore();
  const { loadingUpsert } = feedStore;
  const [submitting, setSubmitting] = useState<boolean>(false);

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onConfirm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalBody
      visible={visible}
      onClose={onClose}
      headerChildren={
        <View style={styles.confirmHeader}>
          <Text style={styles.title}>{title}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeConfirmButton}>
            <Text style={styles.closeConfirmIcon}>×</Text>
          </TouchableOpacity>
        </View>
      }
    >
      <View style={styles.confirmContent}>
        {children && (
          <View style={styles.childrenContainer}>
            {children}
          </View>
        )}
        
        <Text style={styles.confirmMessage}>{confirmMessage}</Text>
        
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            onPress={onClose}
            style={styles.declineButton}
            disabled={submitting || loadingUpsert}
          >
            <Text style={styles.declineButtonText}>{declineButtonText}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleConfirm}
            style={[styles.confirmButton, confirmButtonStyle]}
            disabled={submitting || loadingUpsert}
          >
            {loadingUpsert || submitting ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <Text style={styles.confirmButtonText}>{confirmButtonText}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ModalBody>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 400,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  closeButton: {
    alignSelf: 'flex-end',
  },
  closeIcon: {
    fontSize: 24,
    color: '#6b7280',
    fontWeight: 'bold',
  },
  body: {
    padding: 16,
  },
  confirmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  closeConfirmButton: {
    padding: 4,
  },
  closeConfirmIcon: {
    fontSize: 20,
    color: '#6b7280',
    fontWeight: 'bold',
  },
  confirmContent: {
    width: '100%',
  },
  childrenContainer: {
    marginBottom: 16,
  },
  confirmMessage: {
    fontSize: 16,
    color: '#374151',
    marginBottom: 24,
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    gap: 12,
  },
  declineButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineButtonText: {
    color: '#1f2937',
    fontWeight: 'bold',
    fontSize: 14,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#00ADED', // maydan color
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export { ModalBody, ConfirmModal };