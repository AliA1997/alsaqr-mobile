import { observer } from "mobx-react-lite";
import CommunityFeed from "~/components/shared/CommunityFeed";

export default observer(function Community() {

  return (
    <>
        <CommunityFeed />
    </>
  );
});
