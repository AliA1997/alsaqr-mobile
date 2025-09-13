import React, { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Entypo, Feather } from '@expo/vector-icons'
import { SvgUri } from 'react-native-svg';
import { useNavigation, usePathname, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { observer } from 'mobx-react-lite';
import { useDrawerStatus } from '@react-navigation/drawer';
import { useColorScheme } from '~/lib/useColorScheme';


const TopTabBar = observer((props: any) => {
    const navigation = useNavigation();
    const router = useRouter();
    const pathname = usePathname();
    const childRoutes = [
        "profileDetails",
        "postDetails",
        "sabq",
        "aljazeera",
        "argaam",
        "bleacherReport",
        "cryptoCoinNews"
    ]
    const drawerStatus = useDrawerStatus();
    const { isDarkColorScheme, colors } = useColorScheme();
    const fontColor = isDarkColorScheme ? '#c4ceccff' : 'rgb(0, 0, 0)'

    return (
        <View style={{
            ...styles.container,
            backgroundColor: isDarkColorScheme ? 'rgb(0, 0, 0)' : '#fff'
        }}>
            {childRoutes.some(cr => pathname?.includes(cr)) 
                ? (
                    <Pressable
                        style={styles.tab}
                        onPress={() => {
                            navigation.goBack();
                        }}
                    >
                        <Feather name='arrow-left'size={24} color={fontColor} />
                    </Pressable>
                )
                : (
                    <Pressable
                        style={styles.tab}
                        onPress={() => {
                            navigation.dispatch(DrawerActions.toggleDrawer());
                        }}
                    >
                        {drawerStatus === "open" ? <Feather name="x" size={24} color={fontColor} /> : <Entypo name="list" size={24} color={fontColor} />}
                    </Pressable>
                )}
            {/* flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 8,
        backgroundColor: 'blue' */}
            <Pressable
                key="main-logo"
                style={styles.logo}
                onPress={() => {
                    router.push("/");
                }}
            >
                <SvgUri uri="https://res.cloudinary.com/aa1997/image/upload/v1751518600/favicon_hiqtp9.svg" width="30" height="30" />
            </Pressable>

            <View style={{ width: 100 }}></View>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        height: 100,
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        marginBottom: '90%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E5E5EA',
        paddingVertical: 20,
        paddingHorizontal: 0,
    },
    logo: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 8,
    },
    tab: {
        flex: 1,
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: 8,
        paddingHorizontal: 12
    },
});

export default TopTabBar;