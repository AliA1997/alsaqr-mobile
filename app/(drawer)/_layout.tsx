import { Ionicons, FontAwesome, MaterialIcons, MaterialCommunityIcons, Feather, Entypo } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { Drawer } from 'expo-router/drawer';
import { Text, TouchableOpacity, StyleSheet } from 'react-native'
import { HeaderButton } from '../../components/HeaderButton';
import { DrawerItem } from '@react-navigation/drawer';
import TopTabBar from '~/components/TopTabBar';
import { useColorScheme, useInitialAndroidBarSync } from '~/lib/useColorScheme';
import { observer } from 'mobx-react-lite';
import { useStore } from '~/stores';
import UserProfileDrawerItem from '~/components/common/UserProfileDrawerItem';

export default observer(function () {
  const { commonStore } = useStore();
  const { setSidebarOpened } = commonStore;
  const { isDarkColorScheme, setColorScheme } = useColorScheme();
  const loggedIn = false;
  return (
    <Drawer>
      <Drawer.Screen name='index' options={{ drawerItemStyle: { display: 'none' } }} />
      <Drawer.Screen
        name="explore"
        options={{
          drawerActiveTintColor: '#55a8c2',
          drawerActiveBackgroundColor: isDarkColorScheme ? '#1d2a2e' : '#f7fcfbff',
          header: () => <TopTabBar />,
          drawerLabel: 'Explore',
          drawerIcon: ({ size, color }) => (
            <MaterialIcons name="tag" size={size} color={color} />
          ),
          headerRight: () => (
            <Link href="/modal" asChild>
              <HeaderButton />
            </Link>
          ),
        }}
      />
      <Drawer.Screen
        name="posts"
        options={{
          drawerActiveTintColor: '#55a8c2',
          drawerActiveBackgroundColor: isDarkColorScheme ? '#1d2a2e' : '#f7fcfbff',
          header: () => <TopTabBar />,
          drawerLabel: 'Home',
          drawerIcon: ({ size, color }) => <Ionicons name="home-outline" size={size} color={color} />,
        }}
      />

      <Drawer.Screen
        name="change-theme"
        options={{
          drawerActiveTintColor: '#55a8c2',
          drawerActiveBackgroundColor: isDarkColorScheme ? '#1d2a2e' : '#f7fcfbff',
          drawerContentContainerStyle: { display: loggedIn ? 'flex' : 'none' },
          header: () => <TopTabBar />,
          drawerLabel: ({ color }) => (
            <TouchableOpacity
              focusable={true}
              style={styles.customHeaderLabel}
              onPress={() => setColorScheme(isDarkColorScheme ? 'light' : 'dark')}
            >
              {isDarkColorScheme ? (
                <Feather name="sun" size={24} color={color} />
              ) : (
                <Entypo name="moon" size={24} color={color} />
              )}
              <Text style={{
                ...styles.customHeaderLabelText,
                color: isDarkColorScheme ? '#c4ceccff' : '#1d2a2e',
              }}>{isDarkColorScheme ? 'Light' : 'Dark'}</Text>
            </TouchableOpacity>
          ),
        }}
      />
      <Drawer.Protected guard={!loggedIn}>
        <Drawer.Screen
          name="login"
          options={{
            drawerActiveTintColor: '#55a8c2',
            drawerActiveBackgroundColor: isDarkColorScheme ? '#1d2a2e' : '#f7fcfbff',
            header: () => <TopTabBar />,
            drawerLabel: 'Login',
            drawerIcon: ({ size, color }) => <MaterialCommunityIcons name="login" size={size} color={color} />,
          }}
        />
      </Drawer.Protected>


      <Drawer.Protected guard={loggedIn}>
        <Drawer.Screen
          name="notifications"
          options={{
            drawerActiveTintColor: '#55a8c2',
            drawerActiveBackgroundColor: isDarkColorScheme ? '#1d2a2e' : '#f7fcfbff',
            header: () => <TopTabBar />,
            drawerLabel: 'Notifications',
            drawerIcon: ({ size, color }) => <Ionicons name="notifications" size={size} color={color} />,
          }}
        />
        <Drawer.Screen
          name="lists"
          options={{
            drawerActiveTintColor: '#55a8c2',
            drawerActiveBackgroundColor: isDarkColorScheme ? '#1d2a2e' : '#f7fcfbff',
            headerTitle: 'Lists',
            drawerLabel: 'Lists',
            drawerIcon: ({ size, color }) => <MaterialIcons name="playlist-add-check" size={size} color={color} />,
          }}
        />
        <Drawer.Screen
          name="community"
          options={{
            drawerActiveTintColor: '#55a8c2',
            drawerActiveBackgroundColor: isDarkColorScheme ? '#1d2a2e' : '#f7fcfbff',
            header: () => <TopTabBar />,
            drawerLabel: 'Communities',
            drawerIcon: ({ size, color }) => <FontAwesome name="users" size={size} color={color} />,
          }}
        />
        <Drawer.Screen
          name="messages"
          options={{
            drawerActiveTintColor: '#55a8c2',
            drawerActiveBackgroundColor: isDarkColorScheme ? '#1d2a2e' : '#f7fcfbff',
            header: () => <TopTabBar />,
            drawerLabel: 'Messages',
            drawerIcon: ({ size, color }) => <MaterialCommunityIcons name="email-outline" size={size} color={color} />,
          }}
        />
        <Drawer.Screen
          name="profile"
          options={{
            // drawerItemStyle: { display: loggedIn ? 'flex' : 'none' },
            drawerActiveTintColor: '#55a8c2',
            drawerActiveBackgroundColor: isDarkColorScheme ? '#1d2a2e' : '#f7fcfbff',
            header: () => <TopTabBar />,
            drawerLabel: () => <UserProfileDrawerItem currentSessionUser={{ username: 'novigo.ali', avatar: 'https://res.cloudinary.com/aa1997/image/upload/v1720130142/Web3-Client-Projects/Gm.png', id: '1' }} />
          }}
        />
        <Drawer.Screen
          name="profileSettings"
          options={{
            drawerActiveTintColor: '#55a8c2',
            drawerActiveBackgroundColor: isDarkColorScheme ? '#1d2a2e' : '#f7fcfbff',
            drawerContentContainerStyle: { display: loggedIn ? 'flex' : 'none' },
            drawerLabel: 'Settings',
            header: () => <TopTabBar />,
          }}
        />

        <Drawer.Screen
          name="logout"
          options={{
            drawerActiveTintColor: '#55a8c2',
            drawerActiveBackgroundColor: isDarkColorScheme ? '#1d2a2e' : '#f7fcfbff',
            drawerContentContainerStyle: { display: loggedIn ? 'flex' : 'none' },
            header: () => <TopTabBar />,
            drawerLabel: ({ color }) => (
              <TouchableOpacity focusable={true} style={styles.customHeaderLabel} onPress={() => router.push('/(drawer)/profile')}>
                <MaterialCommunityIcons name="logout" size={24} color={color} />
                <Text style={{
                  ...styles.customHeaderLabelText,
                  color: isDarkColorScheme ? '#c4ceccff' : 'initial',
                }}>Logout</Text>
              </TouchableOpacity>
            ),
          }}
        />
      </Drawer.Protected>

    </Drawer>
  )
});

const styles = StyleSheet.create({
  customHeaderLabel: { flexDirection: 'row', flex: 1 },
  customHeaderLabelText: { width: '50%', marginLeft: 10, paddingVertical: 2 }
});
