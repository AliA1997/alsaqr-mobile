import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, FlatList, ScrollView } from 'react-native';

interface Tab {
  tabKey: string;
  title: string;
  content: any[];
  renderer: (item: any) => React.ReactElement;
  noRecordsContent: string;
}

interface ProfileTabsProps {
  tabs: Tab[];
  loading?: boolean;
}

const ProfileTabs= ({ tabs, loading = false }: ProfileTabsProps) => {
  const [activeTab, setActiveTab] = useState(0);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1d9bf0" />
      </View>
    );
  }

  const activeTabData = tabs[activeTab];

  return (
    <View style={styles.container}>
      {/* Tab Headers */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabHeader}>
        {tabs.map((tab, index) => (
          <TouchableOpacity
            key={tab.tabKey}
            style={[styles.tabHeader, index === activeTab && styles.activeTabHeader]}
            onPress={() => setActiveTab(index)}
          >
            <Text style={[styles.tabHeaderText, index === activeTab && styles.activeTabHeaderText]}>
              {tab.title}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Tab Content */}
      <View style={styles.tabContent}>
        {activeTabData.content.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>{activeTabData.noRecordsContent}</Text>
          </View>
        ) : (
          <FlatList
            data={activeTabData.content}
            renderItem={({ item }) => activeTabData.renderer(item)}
            keyExtractor={(item) => item.post.id}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  tabHeade1rs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e8ed',
  },
  tabHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabHeader: {
    borderBottomColor: '#1d9bf0',
  },
  tabHeaderText: {
    fontSize: 16,
    color: '#657786',
    fontWeight: '500',
  },
  activeTabHeaderText: {
    color: '#1d9bf0',
    fontWeight: 'bold',
  },
  tabContent: {
    flex: 1,
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#657786',
    textAlign: 'center',
  },
});

export default ProfileTabs;