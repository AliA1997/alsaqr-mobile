import { observer } from "mobx-react-lite";
import NotificationFeed from "~/components/notification/NotificationFeed";

export default observer(function Notifications() {

  return (
    <>
        <NotificationFeed />
    </>
  );
});
