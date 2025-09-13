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
import { FilterKeys, useStore } from '@stores/index';
import { PagingParams } from 'models/common';
import { CommonUpsertBoxTypes } from 'models/enums';
import type { ListToDisplay } from 'typings.d';
import { PageTitle } from '../common/Titles';
import CustomPageLoader from '../common/CustomLoader';
import { NoRecordsTitle } from '../common/Titles';
import ListItem from '../list/ListItem';
import ListOrCommunityUpsertModal from '@components/common/ListOrCommunityUpsertModal';

interface Props {}

const ListFeed = observer(({}: Props) => {
  const { authStore, modalStore, listFeedStore } = useStore();
  const { currentSessionUser } = authStore;
  const [mounted, setMounted] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  
  const {
    setPagingParams,
    pagingParams,
    pagination,
    loadingInitial,
    lists,
    loadLists,
  } = listFeedStore;

  const flatListRef = useRef<FlatList>(null);

  const loadFeedRecords = async () => {
    await loadLists(currentSessionUser?.id ?? 'undefined');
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
      console.error('Error loading lists:', error);
    }
  }

  const commonUpsertBoxType = useMemo(() => CommonUpsertBoxTypes.List, []);
  const noRecordsTitle = useMemo(() => 'You don\'t have any lists', []);

  const renderFooter = () => {
    if (!loadingInitial) return null;
    
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#007AFF" />
        <Text style={styles.loadingText}>Loading more lists...</Text>
      </View>
    );
  };

  const renderItem = ({ item, index }: { item: ListToDisplay; index: number }) => (
    <ListItem
      key={item.list.id ?? index.toString()}
      listToDisplay={item}
    />
  );

  const renderEmptyComponent = () => (
    <NoRecordsTitle>{noRecordsTitle}</NoRecordsTitle>
  );

  const keyExtractor = (item: ListToDisplay, index: number) => 
    item.list.id ?? index.toString();

  return (
    <View style={styles.container}>
      <PageTitle>Lists</PageTitle>
      
      <View style={styles.headerButtonContainer}>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => modalStore.showModal(
            <ListOrCommunityUpsertModal 
              loggedInUserId={currentSessionUser?.id!} 
              type={commonUpsertBoxType}
            />
          )}
        >
          <Text style={styles.createButtonText}>
            Create List
          </Text>
        </TouchableOpacity>
      </View>

      {loadingInitial && !mounted ? (
        <CustomPageLoader title="Loading" />
      ) : (
        <FlatList
          ref={flatListRef}
          data={lists}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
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
    minWidth: 150,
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
  itemContainer: {
    marginBottom: 16,
  },
});

export default ListFeed;