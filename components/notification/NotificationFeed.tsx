import React, { useEffect, useRef, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { observer } from "mobx-react-lite";
import { useStore } from "@stores/index";
import { PagingParams } from "models/common";

// Replace these with your RN components
import CustomPageLoader from "../common/CustomLoader";
import {NoRecordsTitle, PageTitle} from "../common/Titles";
import NotificationItemComponent from "./NotificationItem";

interface Props {}

const NotificationFeed: React.FC<Props> = observer(() => {
  const { authStore, notificationStore } = useStore();
  const { currentSessionUser } = authStore;
  const userId = currentSessionUser ? currentSessionUser.id : "";

  const {
    loadNotifications,
    loadingInitial,
    setPagingParams,
    pagingParams,
    setPredicate,
    predicate,
    pagination,
    notifications,
  } = notificationStore;

  const [refreshing, setRefreshing] = useState(false);

  async function getNotifications() {
    try {
      if (userId) {
        await loadNotifications(userId);
      }
    } finally {
    }
  }

  const fetchMoreItems = async (pageNum: number) => {
    setPagingParams(new PagingParams(pageNum, 10));
    if (userId) {
      await loadNotifications(userId);
    }
  };

  useEffect(() => {
    getNotifications();
  }, [userId]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await getNotifications();
    setRefreshing(false);
  };

  const handleEndReached = () => {
    const currentPage = pagination?.currentPage ?? 0;
    const itemsPerPage = pagination?.itemsPerPage ?? 10;
    const totalItems = pagination?.totalItems ?? 0;

    const nextPage = currentPage + 1;
    const totalItemsOnNextPage = nextPage * itemsPerPage;
    const hasMoreItems = totalItems > totalItemsOnNextPage;

    if (!loadingInitial && hasMoreItems) {
      fetchMoreItems(pagingParams.currentPage + 1);
    }
  };

  return (
    <View style={styles.container}>
      <PageTitle>Your Notifications</PageTitle>

      {loadingInitial ? (
        <CustomPageLoader title="Loading" />
      ) : notifications && notifications.length ? (
        <FlatList
          data={notifications}
          keyExtractor={(item, index) =>
            item.notification.id?.toString() ?? index.toString()
          }
          renderItem={({ item }) => (
            <NotificationItemComponent notificationToDisplay={item} />
          )}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.2}
          ListFooterComponent={
            loadingInitial ? (
              <Text style={styles.loadingText}>Loading more notifications...</Text>
            ) : null
          }
        />
      ) : (
        <NoRecordsTitle>No Notifications to show</NoRecordsTitle>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
  },
  loadingText: {
    textAlign: "center",
    padding: 16,
    color: "#777",
  },
});

export default NotificationFeed;
