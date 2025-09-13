import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import Fontisto from '@expo/vector-icons/Fontisto';

interface TabConfig {
  name: string;
  icon: string;
  route: string;
}

const TabBar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const tabs: TabConfig[] = [
    { name: 'Home', icon: 'home', route: 'Home' },
    { name: 'Explore', icon: '', route: 'Explore' },
    { name: 'Messages', icon: 'chatbubble', route: 'Messages' },
    { name: 'Communities', icon: 'people', route: 'Communities' },
    { name: 'Notifications', icon: 'notifications', route: 'Notifications' },
    // { name: 'Lists', icon: 'list', route: 'Lists' },
    // { name: 'Profile', icon: 'person', route: 'Profile' },
    // { name: 'More', icon: 'ellipsis-horizontal', route: 'More' },
  ];

  return (
    <View style={styles.container}>
      {tabs.map((tab, index) => (
        <TouchableOpacity
          key={tab.name}
          style={styles.tab}
          onPress={() => {
            if (tab.route === 'More') {
              // Handle submenu
              console.log('Open submenu');
            } else {
              navigation.navigate(tab.route);
            }
          }}
        >
            {tab.name === 'Explore' ? (
                <Fontisto 
                    name="hashtag" 
                    size={24} 
                    color={state.index === index ? '#007AFF' : '#8E8E93'}
                />
            ) : (
                <Ionicons
                  name={tab.icon as any}
                  size={24}
                  color={state.index === index ? '#007AFF' : '#8E8E93'}
                />
            )}
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    paddingVertical: 20,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
});

export default TabBar;