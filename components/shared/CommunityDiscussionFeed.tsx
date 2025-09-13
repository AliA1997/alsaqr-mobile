import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { useStore } from '@stores/index';
import { PagingParams } from 'models/common';
import { CommonUpsertBoxTypes } from 'models/enums';
import type { CommunityDiscussionToDisplay } from 'models/community';
import CommunityDiscussionItemComponent from '../community/CommunityDiscussionItem';
import { PageTitle } from '../common/Titles';
import CustomPageLoader from '../common/CustomLoader';
import { NoRecordsTitle } from '../common/Titles';
import ListOrCommunityUpsertModal from '@components/common/ListOrCommunityUpsertModal';

interface Props {
  communityId: string;
}

const CommunityDiscussionFeed = observer(({ communityId }: Props) => {
  const { authStore, modalStore, communityDiscussionFeedStore } = useStore();
  const { currentSessionUser } = authStore;
  const [mounted, setMounted] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  
  const {
    pagingParams,
    setPagingParams,
    loadingInitial,
    pagination,
    loadCommunityDiscussions,
    communityDiscussions,
  } = communityDiscussionFeedStore;

  const flatListRef = useRef<FlatList>(null);

  const loadFeedRecords = async () => {
    await loadCommunityDiscussions(currentSessionUser?.id ?? 'undefined', communityId);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFeedRecords();
    setRefreshing(false);
  };

  const fetchMoreItems = async () => {
    if (loadingInitial || !mounted) return;
    
    const currentPage = pagination?.currentPage ?? 0;
    const itemsPerPage = pagination?.itemsPerPage ?? 25;
    const totalItems = pagination?.totalItems ?? 0;
    const totalItemsOnNextPage = (currentPage + 1) * itemsPerPage;
    const hasMoreItems = totalItems > totalItemsOnNextPage;

    if (hasMoreItems) {
      setPagingParams(new PagingParams(currentPage + 1, itemsPerPage));
      await loadFeedRecords();
    }
  };

  useEffect(() => {
    if (currentSessionUser?.id) {
      getPosts();
      setMounted(true);
    }

    return () => {
      setMounted(false);
    };
  }, [currentSessionUser?.id]);

  async function getPosts() {
    try {
      await loadFeedRecords();
    } catch (error) {
      console.error('Error loading discussions:', error);
    }
  }

  const loadedRecords = useMemo(() => {
    return communityDiscussions;
  }, [communityDiscussions, loadingInitial]);

  const commonUpsertBoxType = useMemo(() => CommonUpsertBoxTypes.CommunityDiscussion, []);
  const noRecordsTitle = useMemo(() => 'You are not part of any discussions', []);

  const renderFooter = () => {
    if (!loadingInitial) return null;
    
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#007AFF" />
        <Text style={styles.loadingText}>Loading more discussions...</Text>
      </View>
    );
  };

  const renderItem = ({ item, index }: { item: CommunityDiscussionToDisplay; index: number }) => (
    <CommunityDiscussionItemComponent
      key={item.communityDiscussion.id ?? index}
      communityDiscussionToDisplay={item}
    />
  );

  const renderEmptyComponent = () => (
    <NoRecordsTitle>{noRecordsTitle}</NoRecordsTitle>
  );

  return (
    <View style={styles.container}>
      <PageTitle>Community Discussions</PageTitle>
      
      <View style={styles.headerButtonContainer}>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => modalStore.showModal(
            <ListOrCommunityUpsertModal 
              loggedInUserId={currentSessionUser?.id!} 
              type={commonUpsertBoxType}
              communityId={communityId}
            />
          )}
        >
          <Text style={styles.createButtonText}>
            Create Community Discussion
          </Text>
        </TouchableOpacity>
      </View>

      {loadingInitial && !mounted ? (
        <CustomPageLoader title="Loading" />
      ) : (
        <FlatList
          ref={flatListRef}
          data={loadedRecords}
          renderItem={renderItem}
          keyExtractor={(item, index) => item.communityDiscussion.id ?? index.toString()}
          ListEmptyComponent={renderEmptyComponent}
          ListFooterComponent={renderFooter}
          onEndReached={fetchMoreItems}
          onEndReachedThreshold={0.1}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#007AFF']}
              tintColor={'#007AFF'}
            />
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={10}
        />
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerButtonContainer: {
    padding: 16,
    alignItems: 'center',
  },
  createButton: {
    backgroundColor: '#maydan', // Replace with your brand color
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 12,
    minWidth: 200,
    alignItems: 'center',
  },
  createButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  listContent: {
    flexGrow: 1,
    padding: 16,
  },
  footerLoader: {
    padding: 20,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#666',
    fontSize: 14,
  },
});

export default CommunityDiscussionFeed;