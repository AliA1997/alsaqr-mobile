import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useStore } from "@stores/index";
import CustomPageLoader from "@components/common/CustomLoader";
import PostComponent from "@components/posts/Post";
import { observer } from 'mobx-react-lite';
import { useEffect, useRef, useState } from 'react';

export default observer(function PostDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { feedStore } = useStore();
  const containerRef = useRef<ScrollView | null>(null);
  const [mounted, setMounted] = useState(false);

  const { loadPost, loadedPost, loadingPost } = feedStore;

  useEffect(() => {
    setMounted(true);

    return () => {
      setMounted(false);
    };
  }, []);

  useEffect(() => {
    if (id) {
      loadPost(id);
    }
  }, [id]);

  const isLoading = loadingPost && !loadedPost;

  if (!loadingPost && mounted) {
    return (
      <View style={styles.container}>
        <ScrollView ref={containerRef} contentContainerStyle={styles.scrollContainer}>
          {isLoading ? (
            <CustomPageLoader title="Loading" />
          ) : loadedPost ? (
            <PostComponent postToDisplay={loadedPost} showLabel={true} />
          ) : (
            <View />
          )}
        </ScrollView>
      </View>
    );
  }

  return <CustomPageLoader title="Loading..." />;
})

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderColor: "#333", // adjust for dark/light mode if needed
  },
  scrollContainer: {
    minHeight: "100%",
  },
});
