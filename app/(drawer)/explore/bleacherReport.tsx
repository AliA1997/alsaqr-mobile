import { Text, StyleSheet, View, FlatList, ActivityIndicator } from 'react-native';
import { observer } from 'mobx-react-lite';
import { useStore } from '~/stores';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useEffect } from 'react';
import { ExploreToDisplay } from '~/typings';
import ExploreItemComponent from '~/components/explore/ExploreItem';
import { NoRecordsTitle } from '~/components/common/Titles';

export default observer(function BleacherReport() {
    const { exploreStore } = useStore();
    const {
        loadingInitial,
        setPagingParams,
        bleacherReportNews,
        loadBleacherReportNews,
    } = exploreStore;

    useEffect(() => {
        if (!bleacherReportNews.length)
            loadBleacherReportNews();
    }, []);
    return (
        <>
            <GestureHandlerRootView>
                <FlatList
                    contentContainerStyle={{ paddingTop: 100, justifyContent: 'center', alignItems: 'center' }}
                    data={bleacherReportNews || []}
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