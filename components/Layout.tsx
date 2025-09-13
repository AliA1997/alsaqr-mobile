import { store, StoreContext } from '@stores/index';
import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <StoreContext.Provider value={store}>
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          {children}
        </View>
      </SafeAreaView>
    </StoreContext.Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 16,
  },
});

export default Layout;