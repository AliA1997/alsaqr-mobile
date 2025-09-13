import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { useStore } from '@stores/index';
import { PagingParams } from 'models/common';
import { leadingDebounce } from '@utils/common';
import type { CommentToDisplay } from '../../typings.d';
import CommentComponent from '@components/posts/Comment';

interface Props {
  postId: string;
  alreadyLoadedComments?: CommentToDisplay[];
}

function CommentFeedContainer({ children }: React.PropsWithChildren<any>) {
  return (
    <View style={styles.container}>
      {children}
    </View>
  );
}

const CommentFeed = observer(({ postId, alreadyLoadedComments }: Props) => {
  const [mounted, setMounted] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const { authStore, commentFeedStore } = useStore();
  const { currentSessionUser } = authStore;

  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    setMounted(true);
    return () => {
      setMounted(false);
    };
  }, []);

  const {
    loadingInitial: feedLoadingInitial,
    setPagingParams: setFeedPagingParams,
    pagination: feedPagination,
    comments: loadedComments,
    loadComments,
  } = commentFeedStore;

  const loadCommentsData = async () => {
    await loadComments(postId);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCommentsData();
    setRefreshing(false);
  };

  const fetchMoreItems = async () => {
    if (feedLoadingInitial || !mounted) return;

    const currentPage = feedPagination?.currentPage ?? 1;
    const itemsPerPage = feedPagination?.itemsPerPage ?? 10;
    const totalItems = feedPagination?.totalItems ?? 0;

    const nextPage = currentPage + 1;
    const totalItemsOnNextPage = nextPage * itemsPerPage;
    const hasMoreItems = totalItems > totalItemsOnNextPage;

    if (hasMoreItems) {
      setFeedPagingParams(new PagingParams(nextPage, itemsPerPage));
      await loadCommentsData();
    }
  };

  const getComments = leadingDebounce(async () => {
    await loadCommentsData();
  }, 10000);

  const userId = useMemo(() => currentSessionUser ? currentSessionUser.id : "", [currentSessionUser]);

  const renderItem = ({ item }: { item: CommentToDisplay }) => (
    <CommentComponent
      key={item.id}
      commentToDisplay={item}
      onlyDisplay={false}
    />
  );

  const renderFooter = () => {
    if (!feedLoadingInitial) return null;
    
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#007AFF" />
        <Text style={styles.loadingText}>Loading more comments...</Text>
      </View>
    );
  };

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>Be the first comment</Text>
    </View>
  );

  if (!mounted) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <CommentFeedContainer>
      <FlatList
        ref={flatListRef}
        data={loadedComments}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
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
        style={styles.flatList}
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        maxToRenderPerBatch={5}
        windowSize={10}
      />
    </CommentFeedContainer>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#e5e7eb',
    maxHeight: '100%',
  },
  flatList: {
    flex: 1,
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
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

export { CommentFeedContainer };
export default CommentFeed;