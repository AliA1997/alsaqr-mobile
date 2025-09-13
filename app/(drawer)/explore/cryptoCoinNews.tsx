import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NoRecordsTitle } from '~/components/common/Titles';
import ExploreItemComponent from '~/components/explore/ExploreItem';
import { useStore } from '~/stores';
import { ExploreToDisplay } from '~/typings';

export default observer(function CryptoCoinNews() {
  const { exploreStore } = useStore();
    const {
        loadingInitial,
        setPagingParams,
        cryptoCoinNews,
        loadCryptoCoinNews,
    } = exploreStore;

    useEffect(() => {
        if (!cryptoCoinNews.length)
            loadCryptoCoinNews();
    }, []);
    return (
        <>
            <GestureHandlerRootView>
                <FlatList
                    contentContainerStyle={{ paddingTop: 100, justifyContent: 'center', alignItems: 'center' }}
                    data={cryptoCoinNews || []}
                    renderItem={({ item }: { item: ExploreToDisplay }) => {
                        if (item)
                            return (
                                <ExploreItemComponent key={item.title} exploreItem={item} />
                            )
                        return <View />;
                    }}
                    keyExtractor={(item: ExploreToDisplay, itemIdx: number) => item.title}
                    scrollEventThrottle={16}
                    ListEmptyComponent={
                        loadingInitial ? (
                            <View style={styles.loaderContainer}>
                                <ActivityIndicator size="large" color="#0000ff" />
                                <Text>Loading...</Text>
                            </View>
                        ) : (
                            <NoRecordsTitle>No News to show from Sabq</NoRecordsTitle>
                        )
                    }
                />
            </GestureHandlerRootView>
        </>
    );
})

const styles = StyleSheet.create({
    loaderContainer: {
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
})