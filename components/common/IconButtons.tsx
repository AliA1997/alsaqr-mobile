"use client";
import { TouchableOpacity, Text, View, StyleSheet, ButtonProps, ViewProps, TouchableOpacityProps, TextStyle, ViewStyle, ImageStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { FilterKeys } from "@stores/index";
import { useState } from 'react';
import Entypo from '@expo/vector-icons/Entypo';
import Feather from '@expo/vector-icons/Feather';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { Pressable } from 'react-native-gesture-handler';

interface CommentIconButtonProps extends ButtonProps {
    numberOfComments: number;
}
interface LikesIconButtonProps extends TouchableOpacityProps {
    numberOfLikes: number;
    isLiked: boolean;
}
interface BookmarkIconButtonProps extends TouchableOpacityProps {
    isBookmarked: boolean;
}
interface RePostedIconButtonProps extends TouchableOpacityProps {
    numberOfRePosts: number;
    isRePosted: boolean;
}
interface AddOrFollowIconButtonProps extends ButtonProps {
    isAdded: boolean;
    isFollowing?: boolean;
    filterKey: FilterKeys;
    onIsAlreadyAdded: () => Promise<void>;
    onIsAlreadyFollowing?: () => Promise<void>;
}

interface GoBackButtonProps extends TouchableOpacityProps { }

interface MoreButtonProps extends TouchableOpacityProps {
    containerClassNames?: string;
}

export function CommentIconButton({ onPress, numberOfComments, disabled }: CommentIconButtonProps) {
    const [isPressed, setIsPressed] = useState(false);

    const handlePressIn = () => {
        if (!disabled) {
            setIsPressed(true);
        }
    };

    const handlePressOut = () => {
        setIsPressed(false);
    };

    const handlePress = (e: any) => {
        if (!disabled && onPress) {
            onPress(e);
        }
    };

    const scale = isPressed ? 0.9 : 1;
    const opacity = disabled ? 0.5 : 1;
    const color = disabled ? '#9CA3AF' : '#6B7280'; // gray-400 to gray-500 on hover

    return (
        <TouchableOpacity
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={disabled}
            className="flex cursor-pointer item-center space-x-3 text-gray-400 hover:text-maydan"
            style={[
                { transform: [{ scale }], opacity }
            ]}
            activeOpacity={0.7}
        >
            <View
                style={[
                    styles.content
                ]}>
                <Svg
                    width={20}
                    height={20}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={color}
                    strokeWidth={1.5}
                >
                    <Path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z"
                    />
                </Svg>
                <Text className="text-center">{numberOfComments}</Text>
            </View>
        </TouchableOpacity>
    );
}


export function LikesIconButton({ onPress, numberOfLikes, isLiked, disabled }: LikesIconButtonProps) {
    const [isPressed, setIsPressed] = useState(false);

    const handlePressIn = () => {
        if (!disabled) {
            setIsPressed(true);
        }
    };

    const handlePressOut = () => {
        setIsPressed(false);
    };

    const handlePress = (e: any) => {
        if (!disabled && onPress) {
            onPress(e);
        }
    };

    const scale = isPressed ? 0.9 : 1;
    const opacity = disabled ? 0.5 : 1;
    const color = disabled ? '#9CA3AF' : '#6B7280'; // gray-400 to gray-500 on hover

    return (
        <TouchableOpacity
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={disabled}
            className={`
                flex cursor-pointer item-center space-x-3 
                ${isLiked ? "text-liked" : "text-gray-400"} hover:text-liked`}
            style={[
                { transform: [{ scale }], opacity }
            ]}
            activeOpacity={0.7}
        >
            <View
                style={[
                    styles.content
                ]}
            >
                {isLiked
                    ? (
                        <Entypo
                            name="heart"
                            className="h-5 w-5"
                            size={20}
                            color="red"
                        />
                    ) : (
                        <Entypo
                            name="heart-outlined"
                            className="h-5 w-5"
                            size={20}
                        />
                    )}
                <Text className="text-center">{numberOfLikes}</Text>
            </View>
        </TouchableOpacity>
    );
}

export function RePostedIconButton({ onPress, numberOfRePosts, isRePosted }: RePostedIconButtonProps) {
    const [isPressed, setIsPressed] = useState(false);

    const handlePressIn = () => {
        setIsPressed(true);
    };

    const handlePressOut = () => {
        setIsPressed(false);
    };

    const handlePress = (e: any) => {
        if (onPress) {
            onPress(e);
        }
    };

    const scale = isPressed ? 0.9 : 1;
    return (
        <Pressable
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={[
                { transform: [{ scale }] },
                { zIndex: 10 }
            ]}
        >
            <View
                style={[
                    styles.content
                ]}
            >
                <Svg
                    width={20}
                    height={20}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                >
                    <Path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3l-3 3"
                    />
                </Svg>
                <Text className="text-center">{numberOfRePosts}</Text>
            </View>
        </Pressable>
    );
}

export function BookmarkedIconButton({ onPress, isBookmarked }: BookmarkIconButtonProps) {
    const [isPressed, setIsPressed] = useState(false);

    const handlePressIn = () => {
        setIsPressed(true);
    };

    const handlePressOut = () => {
        setIsPressed(false);
    };

    const handlePress = (e: any) => {
        if (onPress) {
            onPress(e);
        }
    };

    const scale = isPressed ? 0.9 : 1;
    return (
        <TouchableOpacity
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={[
                { transform: [{ scale }] }
            ]}
            activeOpacity={0.7}
        >
            <View
                style={[
                    styles.content
                ]}
            >
                {isBookmarked
                    ? (
                        <FontAwesome
                            name="bookmark"
                            className="h-5 w-5"
                            size={20}
                            color="#55a8c2"
                        />
                    ) : (
                        <FontAwesome
                            name="bookmark-o"
                            className="h-5 w-5"
                            size={20}
                        />
                    )}
            </View>
        </TouchableOpacity>
    );
}


export function AddOrFollowButton({ isAdded, isFollowing, onIsAlreadyAdded, onIsAlreadyFollowing, filterKey }: AddOrFollowIconButtonProps) {

    return (
        <View
            style={[
                styles.content
            ]}
        >

            {isAdded || isFollowing
                ? (
                    <TouchableOpacity
                        onPress={filterKey === FilterKeys.SearchUsers || filterKey === FilterKeys.SearchPosts ? onIsAlreadyAdded : onIsAlreadyFollowing}
                        className={`w-[2.5rem] h-[2.5rem] border rounded-full bg-maydan p-2 hover:bg-[transparent]`}
                    >
                        <Feather
                            name='check'
                            className="h-5 w-5"
                            size={24}
                        />
                    </TouchableOpacity>
                )
                : (
                    <TouchableOpacity
                        onPress={filterKey === FilterKeys.SearchUsers || filterKey === FilterKeys.SearchPosts ? onIsAlreadyAdded : onIsAlreadyFollowing}
                        className='w-[2.5rem] h-[2.5rem] border rounded-full p-2 hover:bg-maydan cursor-pointer'
                    >
                        {filterKey === FilterKeys.SearchUsers ? (
                            <MaterialIcons name="add" size={24} color="currentColor" />
                        ) : (
                            <MaterialIcons name="remove" size={24} color="currentColor" />
                        )}
                    </TouchableOpacity>
                )
            }
        </View>
    );
}


export function GoBackButton(props: GoBackButtonProps) {
    const [isPressed, setIsPressed] = useState(false);
    const navigation = useNavigation();
    const handlePressIn = () => {
        setIsPressed(true);
    };

    const handlePressOut = () => {
        setIsPressed(false);
    };

    const handlePress = (e: any) => {
        e.stopPropagation();
        if (props.onPress)
            props.onPress(e);
        else
            navigation.goBack();
    };

    const scale = isPressed ? 0.9 : 1;
    return (
        <TouchableOpacity
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={[
                { transform: [{ scale }] }
            ]}
            activeOpacity={0.7}
        >
            <View
                className="text-2xl font-medium rounded-full text-blue-400  hover:text-blue-300 float-right cursor-pointer items-center"
            >
                <Feather
                    name="arrow-left"
                    className="h-5 w-5"
                    size={24}
                />
            </View>
        </TouchableOpacity>
    );
}


export function MoreButton({ onPress, containerClassNames }: MoreButtonProps) {
    const [isPressed, setIsPressed] = useState(false);
    const navigation = useNavigation();
    const handlePressIn = () => {
        setIsPressed(true);
    };

    const handlePressOut = () => {
        setIsPressed(false);
    };

    const handlePress = (e: any) => {
        e.stopPropagation();
        if (onPress)
            onPress(e);
    };

    const scale = isPressed ? 0.9 : 1;
    return (
        <TouchableOpacity
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={[
                { transform: [{ scale }] }
            ]}
            activeOpacity={0.7}
        >
            <View
                className="text-2xl font-medium rounded-full text-blue-400  hover:text-blue-300 float-right cursor-pointer items-center"
            >
                <MaterialIcons
                    name="more-horiz"
                    className="h-5 w-5"
                    size={24}
                />
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8, // Added some padding for better touch area
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12, // Equivalent to space-x-3 (approx 12px)
    },
    bookmarkedColor: {
        color: '#55a8c2'
    },
    defaultBookmarkColor: {
        color: '#9ca3af'
    }
});