import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TouchableWithoutFeedback,
  GestureResponderEvent,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { CommonLink } from './Links';

type MoreSectionProps = {
  moreOptions: {
    onPress: (event: GestureResponderEvent) => void;
    title: string;
    Icon: React.ComponentType<any>;
  }[];
  moreOptionStyle?: any;
  moreOptionClassNames?: string;
};

interface MoreMenuOptionProps {
  Icon: React.ComponentType<any>;
  title: string;
  onPress: (event: GestureResponderEvent) => void;
  style?: any;
}

export const MoreMenuOption = observer(({
  Icon,
  style,
  title,
  onPress,
}: MoreMenuOptionProps) => {
  return (
    <CommonLink 
      animatedLink={false} 
      onPress={onPress}
      style={{...styles.menuOption, ...style}}
    >
      <Icon style={styles.icon} />
      <Text style={styles.menuOptionText}>
        {title}
      </Text>
    </CommonLink>
  );
});

function MoreSection({
  moreOptions,
  moreOptionClassNames,
  moreOptionStyle
}: MoreSectionProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);

  const handleDropdownToggle = useCallback(() => {
    setIsDropdownOpen(prev => !prev);
  }, []);

  const handleOptionPress = (onPress: (event: GestureResponderEvent) => void, event: GestureResponderEvent) => {
    setIsDropdownOpen(false);
    onPress(event);
  };

  const closeDropdown = () => {
    setIsDropdownOpen(false);
  };

  return (
    <>
      <View style={[
        styles.container,
        moreOptionStyle ? moreOptionStyle : {},
        moreOptionClassNames ? { /* Apply custom styles if needed */ } : {}
      ]}>
        <View style={styles.spacer} />
        <MoreButton
          onPress={handleDropdownToggle}
          containerStyle={styles.moreButtonContainer}
        />
      </View>
      
      <Modal
        visible={isDropdownOpen}
        transparent={true}
        animationType="fade"
        style={{ bottom: 10 }}
        onRequestClose={closeDropdown}
      >
        <TouchableWithoutFeedback onPress={closeDropdown}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.dropdownContainer}>
                <View style={styles.dropdownContent}>
                  {moreOptions.map((moreOpt, moreOptIdx) => (
                    <MoreMenuOption
                      key={moreOptIdx}
                      onPress={(e) => handleOptionPress(moreOpt.onPress, e)}
                      Icon={moreOpt.Icon}
                      title={moreOpt.title}
                      style={styles.menuOption}
                    />
                  ))}
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
}

// MoreButton component (assuming it exists)
const MoreButton = ({ onPress, containerStyle }: { onPress: () => void; containerStyle?: any }) => (
  <TouchableOpacity onPress={onPress} style={[styles.moreButtonContainer, containerStyle]}>
    <Text style={styles.moreButtonText}>⋯</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    // position: 'absolute',
    marginTop: 2,
    flexDirection: 'row',
    marginLeft: 'auto',
  },
  spacer: {
    flex: 1,
  },
  moreButtonContainer: {
    padding: 8,
  },
  moreButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 50,
    paddingRight: 16,
  },
  dropdownContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    minWidth: 192, // w-48 equivalent
  },
  dropdownContent: {
    paddingVertical: 4,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  icon: {
    width: 16,
    height: 16,
    marginRight: 8,
  },
  menuOptionText: {
    fontSize: 16,
    fontWeight: '300',
    color: '#000',
  },
});

export default MoreSection;