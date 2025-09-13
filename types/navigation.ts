export type RootStackParamList = {
  Home: undefined;
  Explore: undefined;
  ExploreDetail: { id: string };
  Messages: undefined;
  MessageThread: { id: string };
  Communities: undefined;
  CommunityDetail: { id: string };
  Notifications: undefined;
  Lists: undefined;
  Profile: undefined;
  Settings: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}