import React, { useLayoutEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useStore } from "@stores/index";
import { NotificationToDisplay } from "typings.d";
import { 
  getPercievedNumberOfRecord,
  stopPropagationOnClick,
  convertDateToDisplay, 
  formatTimeAgo 
} from '@utils/format';
import { observer } from "mobx-react-lite";

interface Props {
  notificationToDisplay: NotificationToDisplay;
}

export default observer(({ notificationToDisplay }: Props) => {
  const { authStore, modalStore } = useStore();
  const { currentSessionUser } = authStore;
  const { showModal } = modalStore;
  const navigation = useNavigation<any>();

  const [isRead, setIsRead] = useState<boolean>(false);

  const initiallyBooleanValues = useRef<{ read: boolean }>({
    read: false,
  });

  const notificationInfo = notificationToDisplay.notification;

  const checkUserIsLoggedInBeforeUpdatingTweet = async (
    callback: () => Promise<void>
  ) => {
    if (!currentSessionUser?.id) {
      return showModal("LoginModal"); // adapt to your modal system
    }
    await callback();
  };

  useLayoutEffect(() => {
    if (currentSessionUser?.id) {
      initiallyBooleanValues.current = { read: false };
    }
  }, [currentSessionUser]);

  const onIsAlreadyRead = async () => {
    const beforeUpdate = isRead;
    try {
      await checkUserIsLoggedInBeforeUpdatingTweet(async () => {
        // setIsRead(!isRead);
      });
    } catch {
      setIsRead(beforeUpdate);
    }
  };

  const navigateToNotification = () => {
    if (notificationInfo.notificationType.toString().includes("post")) {
      navigation.navigate("PostDetail", {
        id: notificationInfo.relatedEntityId,
      });
    }
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={navigateToNotification}
      activeOpacity={0.7}
    >
      <View style={styles.row}>
        {notificationInfo.image && (
          <Image
            source={{ uri: notificationInfo.image }}
            style={styles.avatar}
          />
        )}
        <View style={styles.messageContainer}>
          <Text style={styles.message}>{notificationInfo.message}</Text>
          {notificationInfo.createdAt && (
              <Text style={styles.timestamp}>
                {formatTimeAgo(convertDateToDisplay(notificationInfo?.createdAt))}
              </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderColor: "#e0e0e0",
    padding: 12,
    backgroundColor: "#fff",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  messageContainer: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  message: {
    fontSize: 14,
    flexShrink: 1,
  },
  time: {
    fontSize: 12,
    color: "#777",
    marginLeft: 8,
  },
  timestamp: {
    fontSize: 14,
    color: '#6b7280',
  },
});
