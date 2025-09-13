import React, { useEffect, useRef, useState } from "react";
import { 
  View, Text, TextInput, TouchableOpacity, 
  FlatList, StyleSheet, ActivityIndicator, Alert 
} from "react-native";
import { observer } from "mobx-react-lite";
import { useStore } from "@stores/index";
import { MessageFormDto, MessageHistoryToDisplay, MessageType } from "typings.d";

const MessagesScreen = observer(() => {
  const { authStore, messageStore } = useStore();
  const isMounted = useRef(false);

  const { currentSessionUser } = authStore;
  const {
    setSelectedDirectMessageHistoryItem,
    selectedDirectMessageHistoryItem,
    loadDirectMessageHistory,
    loadDirectMessages,
    loadingInitial,
    loadingHistory,
    loadingUpsert,
    directMessageHistory,
    directMessages,
    sendDirectMessage,
  } = messageStore;

  const [input, setInput] = useState<string>("");
  const [image, setImage] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  async function loadDirectMessageHistoryItems(userId: string) {
    await loadDirectMessageHistory(userId);
    isMounted.current = true;
  }

  async function loadDirectMessageItems(dHistItem: MessageHistoryToDisplay) {
    setSelectedDirectMessageHistoryItem(dHistItem);
    await loadDirectMessages(currentSessionUser?.id!, dHistItem.receiverId!);
  }

  useEffect(() => {
    if (currentSessionUser?.id) {
      loadDirectMessageHistoryItems(currentSessionUser.id);
    }
    return () => {
      isMounted.current = false;
    };
  }, [currentSessionUser]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;
    setSubmitting(true);

    const messageForm: MessageFormDto = {
      senderId: currentSessionUser?.id!,
      senderUsername: currentSessionUser?.username,
      senderProfileImg: currentSessionUser?.avatar,
      recipientId: selectedDirectMessageHistoryItem?.receiverId,
      recipientUsername: selectedDirectMessageHistoryItem?.receiverUsername,
      recipientProfileImg: selectedDirectMessageHistoryItem?.receiverProfileImage,
      image,
      text: input,
      messageType: MessageType.Direct,
    };

    try {
      await sendDirectMessage(messageForm, currentSessionUser?.id!);
      setInput("");
      setImage("");
      Alert.alert("🚀 Message Posted!");
      await loadDirectMessages(messageForm.senderId, messageForm.recipientId!);
    } finally {
      setSubmitting(false);
    }
  };

  // If no chat selected → show list
  if (!selectedDirectMessageHistoryItem) {
    return (
      <View style={styles.container}>
        <Text style={styles.header}>Messages</Text>
        {loadingHistory && !isMounted.current ? (
          <ActivityIndicator />
        ) : (
          <FlatList
            data={directMessageHistory}
            keyExtractor={(item, idx) => item.receiverId ?? idx.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.listItem}
                onPress={() => loadDirectMessageItems(item)}
              >
                <Text style={styles.listText}>{item.receiverUsername}</Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>Search a user to message</Text>
            }
          />
        )}
      </View>
    );
  }

  // If chat selected → show conversation
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => setSelectedDirectMessageHistoryItem(undefined)}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.header}>{selectedDirectMessageHistoryItem.receiverUsername}</Text>
      </View>

      <FlatList
        data={directMessages}
        keyExtractor={(item, idx) => idx.toString()}
        renderItem={({ item }) => (
          <View style={styles.messageBubble}>
            <Text>{item.message.text}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No direct messages to show</Text>
        }
      />

      <View style={styles.inputRow}>
        <TextInput
          value={input}
          onChangeText={setInput}
          style={styles.input}
          placeholder="Type a message..."
        />
        <TouchableOpacity
          onPress={handleSendMessage}
          disabled={loadingUpsert || submitting}
          style={styles.sendBtn}
        >
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { fontSize: 20, fontWeight: "bold", margin: 10 },
  headerRow: { flexDirection: "row", alignItems: "center", padding: 10 },
  backBtn: { marginRight: 10, color: "blue" },
  listItem: { padding: 15, borderBottomWidth: 1, borderColor: "#eee" },
  listText: { fontSize: 16 },
  emptyText: { textAlign: "center", marginTop: 20, color: "#888" },
  messageBubble: {
    padding: 10,
    margin: 5,
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  inputRow: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#eee",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 20,
    paddingHorizontal: 15,
    marginRight: 10,
  },
  sendBtn: {
    backgroundColor: "blue",
    paddingHorizontal: 15,
    justifyContent: "center",
    borderRadius: 20,
  },
  sendText: { color: "#fff", fontWeight: "bold" },
});

export default MessagesScreen;
