import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { FilterKeys, useStore } from '@stores/index';
import { PagingParams } from 'models/common';
import { leadingDebounce } from '@utils/common';
import PostBox from '../posts/PostBox';
import Post from '../posts/Post';
import { NoRecordsTitle, PageTitle } from '../common/Titles';
import { PostToDisplay } from 'typings';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

interface Props {
  title?: string;
  filterKey?: FilterKeys;
  hideTweetBox?: boolean;
  canAdd?: boolean;
  onAdd?: (post: any) => void;
  postsAlreadyAddedByIds?: string[];
}

const Feed = observer(({ 
  title, 
  filterKey, 
  hideTweetBox, 
  canAdd,
  onAdd,
  postsAlreadyAddedByIds 
}: Props) => {
  const { authStore, bookmarkFeedStore, exploreStore, feedStore, searchStore } = useStore();

  const { currentSessionUser } = authStore;
  const [loading, setLoading] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const containerRef = useRef<FlatList<PostToDisplay>>(null);
  const loaderRef = useRef<View>(null);

  const feedSetLoadingInitial = useMemo(() => {
    if (filterKey === FilterKeys.Explore) return exploreStore.setLoadingInitial;
    return feedStore.setLoadingInitial;
  }, [filterKey]);

  const feedLoadingInitial = useMemo(() => {
    if (filterKey === FilterKeys.Explore) return exploreStore.loadingInitial;
    else if (filterKey === FilterKeys.MyBookmarks) return bookmarkFeedStore.loadingInitial;
    return feedStore.loadingInitial;
  }, [filterKey]);

  const setFeedPagingParams = useMemo(() => {
    if (filterKey === FilterKeys.Explore) return exploreStore.setPagingParams;
    else if (filterKey === FilterKeys.MyBookmarks) return bookmarkFeedStore.setPagingParams;
    return feedStore.setPagingParams;
  }, [filterKey]);

  const feedPagingParams = useMemo(() => {
    if (filterKey === FilterKeys.Explore) return exploreStore.pagingParams;
    else if (filterKey === FilterKeys.MyBookmarks) return bookmarkFeedStore.pagingParams;
    return feedStore.pagingParams;
  }, [filterKey]);

  const feedPagination = useMemo(() => {
    if (filterKey === FilterKeys.Explore) return exploreStore.pagination;
    else if (filterKey === FilterKeys.MyBookmarks) return bookmarkFeedStore.pagination;
    else if (filterKey === FilterKeys.SearchPosts) return searchStore.searchedPostsPagination;
    return feedStore.pagination;
  }, [filterKey]);

  const loadPosts = async () => {
    if (filterKey === FilterKeys.Explore) {
      console.log("need to work on this");
    } else if (filterKey === FilterKeys.MyBookmarks && userId) {
      await bookmarkFeedStore.loadBookmarkedPosts(userId);
    } else if (filterKey === FilterKeys.Normal) {
      await feedStore.loadPosts();
    }
  };

  const getPosts = async () => {
    leadingDebounce(async () => {
      setLoading(true);
      try {          
        await loadPosts();
      } finally {
        setLoading(false);
      }
    }, 10000);
  };

  const fetchMoreItems = async (pageNum: number) => {
    setIsLoading(true);
    setFeedPagingParams(new PagingParams(pageNum, 10));
    await loadPosts();
    setIsLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await getPosts();
    setRefreshing(false);
  };

  useEffect(() => {
    if (!filterKey) return;
    getPosts();
  }, [filterKey]);

  const loadedPosts = useMemo(() => {
    if (filterKey === FilterKeys.Explore) return exploreStore.explorePosts;
    else if (filterKey === FilterKeys.MyBookmarks) return bookmarkFeedStore.bookmarkedPosts;
    else if (filterKey === FilterKeys.SearchPosts) return searchStore.searchedPosts;
    return feedStore.posts;
  }, [filterKey, feedStore.posts, exploreStore.explorePosts, bookmarkFeedStore.bookmarkedPosts, searchStore.searchedPosts]);

  const userId = useMemo(() => currentSessionUser ? currentSessionUser.id : "", [currentSessionUser]);
  // const bookmarks = useMemo(() => currentSessionUser ? currentSessionUser.bookmarks : undefined, [currentSessionUser]);
  // const reposts = useMemo(() => currentSessionUser ? currentSessionUser.reposts : undefined, [currentSessionUser]);
  // const likedPosts = useMemo(() => currentSessionUser ? currentSessionUser.likedPosts : undefined, [currentSessionUser]);

  const handleScroll = (event: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 20;
    const isCloseToBottom = layoutMeasurement.height + contentOffset.y >=
      contentSize.height - paddingToBottom;

    if (isCloseToBottom && !feedLoadingInitial) {
      const currentPage = feedPagination?.currentPage ?? 1;
      const itemsPerPage = feedPagination?.itemsPerPage ?? 10;
      const totalItems = feedPagination?.totalItems ?? 0;
      const nextPage = currentPage + 1;
      const totalItemsOnNextPage = nextPage * itemsPerPage;
      const hasMoreItems = totalItems > totalItemsOnNextPage;

      if (hasMoreItems) {
        fetchMoreItems(currentPage + 1);
      }
    }
  };

  return (
    <GestureHandlerRootView>

        <FlatList
          ref={containerRef}
          data={loadedPosts || []}
          renderItem={({ item }: { item: PostToDisplay }) => {
            if(item)
              return (
                <Post
                  key={item.post.id}
                  postToDisplay={item}
                  onAdd={onAdd}
                  canAdd={canAdd}
                  postsAlreadyAddedByIds={postsAlreadyAddedByIds}
                  filterKey={filterKey}
                  onlyDisplay={false}
                />
              )
            return <View />;
          }}
          keyExtractor={(item: PostToDisplay, itemIdx: number) => item?.post?.id ?? itemIdx}
          scrollEventThrottle={16}
          ListHeaderComponent={
            <>
              {title && <PageTitle>{title}</PageTitle>}
              {currentSessionUser && !hideTweetBox && (
                <PostBox filterKey={filterKey || FilterKeys.Normal} />
              )}
            </>
          }
          ListEmptyComponent={
            loading ? (
              <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#0000ff" />
                <Text>Loading...</Text>
              </View>
            ) : (
              <NoRecordsTitle>No Posts to show</NoRecordsTitle>
            )
          }
          ListFooterComponent={
            feedLoadingInitial ? (
              <View ref={loaderRef} style={styles.loadMoreContainer}>
                <ActivityIndicator size="small" color="#0000ff" />
                <Text>Loading more posts...</Text>
              </View>
            ) : <></>
          }
          onScroll={handleScroll}
        />
    </GestureHandlerRootView>
    );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
    paddingTop: 25,
  },
  loaderContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadMoreContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Feed;