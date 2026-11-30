import { View } from "react-native";
import { AddEntryButton } from "../../components/add-entry-button";
import { PlaceholderScreen } from "../../components/placeholder-screen";

export default function SummaryScreen() {
  return (
    <View className="flex-1">
      <PlaceholderScreen title="Summary" showTopInset={false} />
      <AddEntryButton />
    </View>
  );
}
