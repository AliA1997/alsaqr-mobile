import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  Image,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { ModalLoader } from './CustomLoader';
import { OptimizedImage } from './Image';
import { NoRecordsTitle } from './Titles';
import { ContentContainerWithRef } from './Containers';

type Tab = {
  tabKey: string;
  title: string;
  image?: string;
  content: any[];
  noRecordsContent: string;
  renderer: (obj: any, index: number) => React.ReactNode;
};

type TabsProps = {
  tabs: Tab[];
  showNumberOfRecords?: boolean;
  loading: boolean;
  loadOnTabSwitch?: (tab: string) => Promise<void>;
  containerStyle?: StyleProp<ViewStyle>;
};

function Tabs({
  tabs,
  showNumberOfRecords,
  loading,
  loadOnTabSwitch,
  containerStyle,
}: TabsProps) {
  const containerRef = useRef<ScrollView>(null);
  const [activeTab, setActiveTab] = useState<string>(tabs[0]?.tabKey || '');

  const tabLinks = useMemo(
    () =>
      tabs.map((t) => ({
        tabKey: t.tabKey,
        title: t.title,
        image: t.image ?? undefined,
        numberOfRecords: t.content.length,
      })),
    [tabs]
  );

  const tabContents = useMemo(
    () =>
      tabs.map((t) => ({
        tabKey: t.tabKey,
        content: t.content,
        renderer: t.renderer,
        noRecordsContent: t.noRecordsContent,
      })),
    [tabs]
  );

  const handleTabSwitch = useCallback((tab: string) => {
    setActiveTab(tab);
    if (loadOnTabSwitch) {
      loadOnTabSwitch(tab);
    }
  }, [loadOnTabSwitch]);

  const renderTabLink = ({
    tl,
    tlIdx,
  }: {
    tl: { tabKey: string; title: string; image?: string; numberOfRecords: number };
    tlIdx: number;
  }) => (
    <TouchableOpacity
      key={tlIdx}
      onPress={() => handleTabSwitch(tl.tabKey)}
      style={[
        styles.tabLink,
        activeTab === tl.tabKey && styles.activeTabLink,
      ]}
    >
      {tl.image ? (
        <OptimizedImage
          src={tl.image}
          alt={tl.title}
        />
      ) : (
        <Text style={[
          styles.tabLinkText,
          activeTab === tl.tabKey && styles.activeTabLinkText
        ]}>
          {tl.title}
        </Text>
      )}

      {showNumberOfRecords && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {tl.numberOfRecords}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderTabContent = ({
    tC,
    tCIdx,
  }: {
    tC: {
      tabKey: string;
      content: any[];
      renderer: (obj: any, index: number) => React.ReactNode;
      noRecordsContent: string;
    };
    tCIdx: number;
  }) => {
    if (activeTab !== tC.tabKey) {
      return null;
    }

    return (
      <View key={tCIdx} style={styles.tabContent}>
        {loading ? (
          <ModalLoader />
        ) : tC.content && tC.content.length ? (
          <FlatList
            data={tC.content}
            renderItem={({ item, index }) => tC.renderer(item, index) as any}
            keyExtractor={(item, index) => `tab-item-${index}`}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <NoRecordsTitle>{tC.noRecordsContent}</NoRecordsTitle>
        )}
      </View>
    );
  };

  return (
    <ContentContainerWithRef
      style={[styles.container, containerStyle]}
      innerRef={containerRef}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsContainer}
        contentContainerStyle={styles.tabsContentContainer}
      >
        {tabLinks.map((tl, tlIdx) => renderTabLink({ tl, tlIdx }))}
      </ScrollView>

      <View style={styles.contentContainer}>
        {tabContents.map((tC, tCIdx) => renderTabContent({ tC, tCIdx }))}
      </View>
    </ContentContainerWithRef>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabsContainer: {
    flexGrow: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tabsContentContainer: {
    paddingHorizontal: 16,
  },
  tabLink: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabLink: {
    borderBottomColor: '#3B82F6', // Active tab indicator
  },
  tabLinkText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280', // Default text color
  },
  activeTabLinkText: {
    color: '#3B82F6', // Active text color
    fontWeight: '600',
  },
  tabImage: {
    width: 24,
    height: 24,
  },
  badge: {
    backgroundColor: '#EF4444', // bg-red-500
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
    minWidth: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  contentContainer: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
    padding: 16,
  },
});

export default Tabs;