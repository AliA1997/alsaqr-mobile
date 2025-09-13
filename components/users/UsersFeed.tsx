import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  NativeSyntheticEvent,
  NativeScrollEvent,
  RefreshControl,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { useNavigation, useRoute } from '@react-navigation/native';

import type { UserItemToDisplay } from 'typings.d';
import { FilterKeys, useStore } from '@stores/index';
import { PageTitle } from '../common/Titles';
import UserItemComponent from './UserItem';
import { ModalLoader } from '../common/CustomLoader';

interface Props {
  title?: string;
  loggedInUserId?: string;
  filterKey: FilterKeys;
  usersAlreadyAddedOrFollowedByIds: string[];
  onAddOrFollow: (u: UserItemToDisplay) => void;
}

function FeedContainer({ children }: React.PropsWithChildren<any>) {
  return (
    <View style={styles.feedContainer}>
      {children}
    </View>
  );
}

const UsersFeed = observer(({ 
  title, 
  loggedInUserId, 
  filterKey, 
  usersAlreadyAddedOrFollowedByIds, 
  onAddOrFollow 
}: Props) => {
  const navigation = useNavigation();
  const route = useRoute();
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const { searchStore } = useStore();
  const scrollViewRef = useRef<ScrollView>(null);

  const userFeedSetLoadingInitial = useMemo(() => {
    return searchStore.setSearchUsersLoadingInitial;
  }, [searchStore.searchUsersLoadingInitial]);

  const feedLoadingInitial = useMemo(() => {
    return searchStore.searchUsersLoadingInitial;
  }, [searchStore.searchUsersLoadingInitial]);

  const setUserFeedPagingParams = useMemo(() => {
    return searchStore.setSearchedUsersPagingParams;
  }, [searchStore.searchedUsersPagingParams.currentPage]);

  const setUserFeedPredicate = useMemo(() => {
    return searchStore.setSearchedUsersPredicate;
  }, []);

  const userFeedPagingParams = useMemo(() => {
    return searchStore.searchedUsersPagingParams;
  }, [searchStore.searchedUsersPagingParams.currentPage]);

  const userFeedPagination = useMemo(() => {
    return searchStore.searchedUsersPagination;
  }, [searchStore.searchedUsersPagingParams.currentPage]);

  const userFilterPredicate = useMemo(() => {
    return searchStore.searchedUsersPredicate;
  }, []);

  const loadUsers = async () => {
    await searchStore.loadSearchedUsers(loggedInUserId ?? "");
  };

  async function getUsers() {
    setLoading(true);
    try {
      // In React Native, we get params from route.params instead of URL search params
      const paramsFromRoute: any = route.params || {};
      
      if (
        paramsFromRoute.currentPage && 
        paramsFromRoute.itemsPerPage &&
        (paramsFromRoute.currentPage !== userFilterPredicate.get('currentPage') ||
         paramsFromRoute.itemsPerPage !== userFilterPredicate.get('itemsPerPage') ||
         paramsFromRoute.searchTerm !== userFilterPredicate.get('searchTerm'))
      ) {
        setUserFeedPagingParams({
          currentPage: paramsFromRoute.currentPage,
          itemsPerPage: paramsFromRoute.itemsPerPage,
        });
        setUserFeedPredicate('searchTerm', paramsFromRoute.searchTerm);
      }
      
      await loadUsers();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const fetchMoreItems = async (pageNum: number) => {
    setUserFeedPagingParams({
      currentPage: pageNum,
      itemsPerPage: 25,
    });
    await loadUsers();
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await getUsers();
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 100; // Load more when 100px from bottom
    
    const isCloseToBottom = 
      layoutMeasurement.height + contentOffset.y >= 
      contentSize.height - paddingToBottom;

    if (isCloseToBottom && !feedLoadingInitial) {
      const currentPage = userFeedPagination?.currentPage ?? 0;
      const itemsPerPage = userFeedPagination?.itemsPerPage ?? 25;
      const totalItems = userFeedPagination?.totalItems ?? 0;
      const nextPage = currentPage + 1;
      const totalItemsOnNextPage = nextPage * itemsPerPage;
      const hasMoreItems = totalItems > totalItemsOnNextPage;

      if (hasMoreItems) {
        fetchMoreItems(userFeedPagingParams.currentPage + 1);
      }
    }
  };

  useEffect(() => {
    if (!filterKey) return;
    getUsers();
  }, [filterKey, route.params]);

  const loadedUsers = useMemo(() => {
    return searchStore.searchedUsers;
  }, [searchStore.searchedUsers]);

  const LoadMoreTrigger = () => {
    return (
      <View style={styles.loadMoreContainer}>
        {feedLoadingInitial && (
          <ActivityIndicator size="small" color="#0000ff" />
        )}
      </View>
    );
  };

  return (
    <View style={[
      styles.container,
      (filterKey === FilterKeys.SearchUsers || filterKey === FilterKeys.Register) && 
        styles.modalContainer
    ]}>
      {title && <PageTitle>{title}</PageTitle>}
      
      {loggedInUserId && (
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search users..."
            placeholderTextColor="#666"
            // You'll need to implement search functionality
          />
        </View>
      )}

      <ScrollView
        ref={scrollViewRef}
        style={[
          styles.contentContainer,
          (filterKey === FilterKeys.SearchUsers || filterKey === FilterKeys.Register) && 
            styles.modalContentContainer
        ]}
        onScroll={handleScroll}
        scrollEventThrottle={400}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        }
        keyboardShouldPersistTaps="handled"
      >
        {loading ? (
          <ModalLoader />
        ) : (
          <>
            {(loadedUsers ?? []).map((userRec: UserItemToDisplay, userKey) => (
              <UserItemComponent
                key={userRec.user.id ?? userKey.toString()}
                loggedInUserId={loggedInUserId}
                filterKey={filterKey}
                userItemToDisplay={userRec}
                usersAlreadyFollowedOrAddedIds={usersAlreadyAddedOrFollowedByIds}
                onAddOrFollow={onAddOrFollow}
                canAddOrFollow={true}
                onModal={true}
              />
            ))}
            <LoadMoreTrigger />
          </>
        )}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  feedContainer: {
    flex: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#e5e7eb',
    maxHeight: '100%',
  },
  container: {
    flex: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  modalContainer: {
    zIndex: 100,
    maxHeight: '60%',
  },
  searchContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchInput: {
    height: 40,
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#000000',
  },
  contentContainer: {
    flex: 1,
  },
  modalContentContainer: {
    minHeight: '30%',
    maxHeight: '40%',
  },
  loadMoreContainer: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
});

export { FeedContainer };
export default UsersFeed;