import { observer } from "mobx-react-lite";
import Feed from "~/components/shared/Feed";
import { FilterKeys, useStore } from "~/stores/index";

export default observer(function Home() {
  const { feedStore } = useStore();

  return (
    <>
      <Feed title="Popular Posts" filterKey={FilterKeys.Normal} />;
    </>
  );
});
