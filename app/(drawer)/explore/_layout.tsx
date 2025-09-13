import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import Svg, { SvgUri } from 'react-native-svg';

import { TabBarIcon } from '~/components/TabBarIcon';
import { useColorScheme } from '~/lib/useColorScheme';

export default function TabLayout() {
  const { isDarkColorScheme } = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#55a8c2',
        tabBarActiveBackgroundColor: isDarkColorScheme ? '#1d2a2e': '#f7fcfbff',
        tabBarStyle: { padding: 20 }
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Recent News',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={30} name="newspaper" color={color} />,
        }}
      />
      <Tabs.Screen
        name="aljazeera"
        options={{
          title: "AJ",
          tabBarIcon: ({ color }) => <SvgUri
                                        width="28"
                                        height="28"
                                        uri="https://alsaqr.netlify.app/explore-sources/aljazeeraenglish.svg"
                                      />,
        }}
      />
      <Tabs.Screen
        name="argaam"
        options={{
          title: "Argaam",
          tabBarIcon: ({ color }) => <SvgUri
                                        width="28"
                                        height="28"
                                        uri="https://alsaqr.netlify.app/explore-sources/argaam.svg"
                                      />,
        }}
      />
      <Tabs.Screen
        name="bleacherReport"
        options={{
          title: "BR",
          tabBarIcon: ({ color }) => <SvgUri
                                        width="28"
                                        height="28"
                                        uri="https://alsaqr.netlify.app/explore-sources/bleacher-report.svg"
                                      />,
        }}
      />
      <Tabs.Screen
        name="cryptoCoinNews"
        options={{
          title: "CCN",
          tabBarIcon: ({ color }) => <SvgUri
                                        width="28"
                                        height="28"
                                        uri="https://alsaqr.netlify.app/explore-sources/cryptocoinnews.svg"
                                      />,
        }}
      />
      <Tabs.Screen
        name="sabq"
        options={{
          title: "Sabq",
          tabBarIcon: ({ color }) => <SvgUri
                                        width="28"
                                        height="28"
                                        uri="https://alsaqr.netlify.app/explore-sources/sabq.svg"
                                      />,
        }}
      />
    </Tabs>
  );
}
