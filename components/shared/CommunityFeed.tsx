import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Platform,
} from 'react-native';
import { observer } from "mobx-react-lite";
import { useStore } from "@stores/index";
import { PagingParams } from "models/common";
import { CommonUpsertBoxTypes } from 'models/enums';
import type { CommunityToDisplay } from "typings.d";
import CommunityItemComponent from "../community/CommunityItem";
import ListOrCommunityUpsertModal from "@components/common/ListOrCommunityUpsertModal";

interface Props {}

const CommunityFeed = observer(({ }: Props) => {
  const { authStore, modalStore, communityFeedStore } = useStore();
  const { currentSessionUser } = authStore;
  const containerRef = useRef<ScrollView>(null);
  const [mounted, setMounted] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const {
    pagingParams,
    setPagingParams,
    pagination,
    predicate,
    setPredicate,
    loadingInitial,
    loadCommunities,
    communities
  } = communityFeedStore;

  async function getPosts() {
    try {
      // In React Native, you might get params from navigation or async storage
      // instead of window.location.search
      // const paramsFromQryString = await getStoredQueryParams();
      
      // For now, we'll proceed with loading without URL params
      await loadFeedRecords();
    } catch (error) {
      console.error('Error loading communities:', error);
    }
  }

  const fetchMoreItems = async (pageNum: number) => {
    setIsLoadingMore(true);
    setPagingParams(new PagingParams(pageNum, 25));
    await loadFeedRecords();
    setIsLoadingMore(false);
  };

  const loadFeedRecords = async () => {
    await loadCommunities(currentSessionUser?.id ?? 'undefined');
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

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 20;
    
    const isCloseToBottom = 
      layoutMeasurement.height + contentOffset.y >= 
      contentSize.height - paddingToBottom;

    const currentPage = pagination?.currentPage ?? 0;
    const itemsPerPage = pagination?.itemsPerPage ?? 25;
    const totalItems = pagination?.totalItems ?? 0;
    const nextPage = currentPage + 1;
    const totalItemsOnNextPage = nextPage * itemsPerPage;
    const hasMoreItems = (totalItems > totalItemsOnNextPage);

    if (isCloseToBottom && !loadingInitial && hasMoreItems && mounted && !isLoadingMore) {
      fetchMoreItems(pagingParams.currentPage + 1);
    }
  };

  const commonUpsertBoxType = useMemo(() => CommonUpsertBoxTypes.Community, []);
  const noRecordsTitle = useMemo(() => 'You are not part of any communities', []);

  const LoadMoreTrigger = () => {
    if (!isLoadingMore) return null;
    
    return (
      <View style={{ padding: 20, alignItems: 'center' }}>
        <ActivityIndicator size="small" color="#maydan" />
        <Text style={{ marginTop: 8, color: '#666' }}>Loading more communities...</Text>
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#333' }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>Communities</Text>
      </View>
      
      <View style={{ padding: 20, alignItems: 'center' }}>
        <TouchableOpacity
          style={{
            borderRadius: 25,
            backgroundColor: '#maydan',
            paddingHorizontal: 20,
            paddingVertical: 10,
          }}
          onPress={() => modalStore.showModal(
            <ListOrCommunityUpsertModal 
              loggedInUserId={currentSessionUser?.id!} 
              type={commonUpsertBoxType}
            />
          )}
        >
          <Text style={{ color: 'white', fontWeight: 'bold' }}>Create Community</Text>
        </TouchableOpacity>
      </View>

      {loadingInitial || !mounted ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#maydan" />
          <Text style={{ marginTop: 16, color: 'white' }}>Loading communities...</Text>
        </View>
      ) : (
        <ScrollView
          ref={containerRef}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          contentContainerStyle={{ padding: 16 }}
        >
          {communities && communities.length ? (
            <>
              {communities.map((record: CommunityToDisplay, recordKey) => (
                <CommunityItemComponent
                  key={record.community.id ?? recordKey.toString()}
                  community={record}
                />
              ))}
              <LoadMoreTrigger />
            </>
          ) : (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 }}>
              <Text style={{ color: 'white', fontSize: 16, textAlign: 'center' }}>
                {noRecordsTitle}
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
});

export default CommunityFeed;