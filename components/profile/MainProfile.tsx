import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    RefreshControl
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { observer } from 'mobx-react-lite';
import UserHeader from './UserHeader';
import PostComponent from '../posts/Post';
import Tabs from '../common/Tabs';
import { useStore } from '~/stores';

interface MainProfileProps {
    username?: string;
}

const MainProfile = observer(({
    username
}: MainProfileProps) => {

    const { authStore, userStore } = useStore();
    const { currentSessionUser } = authStore;
    const userName = username ? username : currentSessionUser?.username ?? '';
    const [currentSession, setCurrentSession] = useState<any>(null);
    const [refreshing, setRefreshing] = useState(false);

    const {
        loadProfile,
        currentUserProfile,
        loadProfilePosts,
        currentUserProfilePosts,
        loadingPosts,
        followUser,
        unFollowUser,
        loadingFollow
    } = userStore;

    async function refreshProfileInfo() {
        await loadProfile(userName);
    }

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await refreshProfileInfo();
        if (currentUserProfile) {
            await loadProfilePosts(currentUserProfile.user.id);
        }
        setRefreshing(false);
    }, [username, currentUserProfile]);

    useEffect(() => {
        async function getProfileInfo() {
            // Simulate session retrieval - replace with your auth logic
            const mockSession = { user: { username: userName } };
            setCurrentSession(mockSession);

            await loadProfile(userName);
            if (currentUserProfile) {
                await loadProfilePosts(currentUserProfile.user.id);
            }
        }

        getProfileInfo();
    }, [username]);

    const handleFollowPress = async () => {
        if (!currentSession || !currentUserProfile) return;

        const isFollowing = currentSession.user.followingUsers?.some(
            (fU: any) => fU.id === currentUserProfile.user.id
        ) ?? false;

        if (isFollowing) {
            await unFollowUser(currentSession.user.id, currentUserProfile.user.id);
        } else {
            await followUser(currentSession.user.id, currentUserProfile.user.id);
        }

        await refreshProfileInfo();
    };

    const handleMessagePress = () => {
        // Implement message functionality
        console.log('Message pressed');
    };

    const handleAddToListPress = () => {
        // Implement add to list functionality
        console.log('Add to list pressed');
    };

    const renderPost = useCallback((post: any) => (
        <PostComponent
            key={post.post.id}
            postToDisplay={post}
        />
    ), []);

    if (!currentUserProfile) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#1d9bf0" />
                <Text style={styles.loadingText}>Loading...</Text>
            </View>
        );
    }

    const tabs = [
        {
            tabKey: "recent",
            title: "Recent",
            content: currentUserProfilePosts?.userPosts ?? [],
            renderer: renderPost,
            noRecordsContent: 'No posts'
        },
        {
            tabKey: "reposts",
            title: "Reposts",
            content: currentUserProfilePosts?.repostedPosts ?? [],
            renderer: renderPost,
            noRecordsContent: 'No reposts found'
        },
        {
            tabKey: "bookmarks",
            title: "Bookmarks",
            content: currentUserProfilePosts?.bookmarkedPosts ?? [],
            renderer: renderPost,
            noRecordsContent: 'No bookmarks found'
        },
        {
            tabKey: "replied-posts",
            title: "Replies",
            content: currentUserProfilePosts?.repliedPosts ?? [],
            renderer: renderPost,
            noRecordsContent: 'No replied posts found'
        },
        {
            tabKey: "liked-posts",
            title: "Liked Posts",
            content: currentUserProfilePosts?.likedPosts ?? [],
            renderer: renderPost,
            noRecordsContent: 'No liked posts found'
        },
    ];

    return (
        <ScrollView
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
        >
            <UserHeader
                currentSession={currentSession}
                profileInfo={currentUserProfile}
                refreshProfileInfo={refreshProfileInfo}
                numberOfPosts={currentUserProfilePosts?.userPosts?.length ?? 0}
                followerCount={currentUserProfile.followers?.length ?? 0}
                followingCount={currentUserProfile.following?.length ?? 0}
                onMessagePress={handleMessagePress}
                onFollowPress={handleFollowPress}
                onAddToListPress={handleAddToListPress}
                loadingFollow={loadingFollow}
            />

            <Tabs
                tabs={tabs}
                loading={loadingPosts}
            />
        </ScrollView>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#657786',
    },
});

export default MainProfile;