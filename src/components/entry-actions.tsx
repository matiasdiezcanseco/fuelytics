import { useRouter } from "expo-router";
import { ActivityIndicator, Alert, Keyboard, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "../theme";
import { FlowButton, LineIcon } from "./flow-controls";

type EntryKind = "drive" | "refuel";

export function EntryFormHeader({ title, disabled }: { title: string; disabled: boolean }) {
  const router = useRouter();
  const { colors } = useAppTheme();
  return (
    <View className="flex-row items-center justify-between gap-[8px] px-[20px] pt-[16px]">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close without saving"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace("/");
        }}
        className="h-[44px] w-[44px] items-center justify-center rounded-full bg-surface dark:bg-surface-dark"
      >
        <LineIcon path="M6 6l12 12M18 6L6 18" color={colors.primary} size={18} strokeWidth={2} />
      </Pressable>
      <Text accessibilityRole="header" className="shrink text-center font-app-semibold text-[19px] text-primary dark:text-primary-dark">
        {title}
      </Text>
      <View className="w-[44px]" />
    </View>
  );
}

export function confirmEntryDeletion(kind: EntryKind, remove: () => Promise<unknown>) {
  Keyboard.dismiss();
  Alert.alert(`Delete ${kind}?`, `This ${kind} will be permanently deleted.`, [
    { text: "Cancel", style: "cancel" },
    {
      text: "Delete",
      style: "destructive",
      onPress: () => {
        void remove().catch(() => Alert.alert(`Couldn’t delete this ${kind}`, "Try again."));
      },
    },
  ], { cancelable: true });
}

export function DeleteEntryButton({
  kind,
  pending,
  disabled,
  onPress,
}: {
  kind: EntryKind;
  pending: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <View className="mt-[12px] border-t border-border pt-[16px] dark:border-border-dark">
      <FlowButton
        label={pending ? `Deleting ${kind}…` : `Delete ${kind}`}
        variant="destructive"
        disabled={disabled}
        onPress={onPress}
      />
    </View>
  );
}

export function EntryLoadState({
  kind,
  pending,
  retry,
}: {
  kind: EntryKind;
  pending: boolean;
  retry?: () => void;
}) {
  const router = useRouter();
  const { colors } = useAppTheme();
  return (
    <SafeAreaView className="flex-1 items-center justify-center gap-[16px] bg-background px-[20px] dark:bg-background-dark">
      {pending ? (
        <ActivityIndicator accessibilityLabel={`Loading ${kind}`} color={colors.accent} />
      ) : (
        <Text accessibilityRole="alert" className="text-center font-app-body text-base text-primary dark:text-primary-dark">
          {retry ? `Couldn’t load this ${kind}.` : `This ${kind} is unavailable.`}
        </Text>
      )}
      {retry && <FlowButton label="Try again" onPress={retry} />}
      <FlowButton label="Back to History" variant="outline" onPress={() => router.dismissTo("/history")} />
    </SafeAreaView>
  );
}
