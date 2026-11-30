import { useEffect, useState, type ReactNode } from "react";
import {
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { FlowButton, LineIcon, SelectionMark } from "../components/flow-controls";
import type { SetupInput } from "../db/app-repository";
import type { UnitPreset } from "../domain";
import { useCompleteSetup } from "../state/app-queries";
import { useAppStore } from "../state/app-store";
import { useAppTheme } from "../theme";

const steps = [
  { title: "Name your first vehicle", description: "Choose a name you’ll recognize in the vehicle switcher." },
  { title: "Choose your currency", description: "This labels the amounts you enter for Refuels." },
  { title: "Choose your units", description: "This sets how numbers are shown and how forms ask for them. You can change each unit later in Settings." },
];

const currencies = [
  { value: "PEN", label: "PEN", description: "Peruvian sol" },
  { value: "USD", label: "USD", description: "US dollar" },
] as const;

const presets = [
  { value: "metric", label: "Metric", description: "km, litres, L/100 km, km/h" },
  { value: "us", label: "US", description: "miles, gallons, mpg, mph" },
] as const;

function PresetGauge({ preset, selected }: { preset: UnitPreset; selected: boolean }) {
  const { colors } = useAppTheme();
  const metric = preset === "metric";
  const needle = selected ? colors.primary : colors["strong-muted"];

  return (
    <Svg width={84} height={70} viewBox="0 0 84 70" accessible={false}>
      <Path
        d="M12.56 57A34 34 0 1 1 71.44 57"
        fill="none"
        stroke={colors["control-border"]}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <Path
        d={metric ? "M12.56 57A34 34 0 0 1 28.82 8.66" : "M12.56 57A34 34 0 0 1 39.63 6.08"}
        fill="none"
        stroke={selected ? colors.accent : colors["neutral-bar"]}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <Path
        d={metric ? "M44.33 45.53L31.92 16.03" : "M42.42 45.99L40.19 14.06"}
        stroke={needle}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <Circle cx={42} cy={40} r={4} fill={needle} />
    </Svg>
  );
}

function SetupOption({
  label,
  description,
  selected,
  onPress,
  icon,
  disabled = false,
}: {
  label: string;
  description: string;
  selected: boolean;
  onPress: () => void;
  icon?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`flex-row items-center gap-[16px] rounded-[18px] border-2 bg-surface p-[16px] dark:bg-surface-dark ${
        selected
          ? "border-accent dark:border-accent-dark"
          : "border-control-border dark:border-control-border-dark"
      }`}
    >
      {icon}
      <View className="flex-1 gap-[2px]">
        <Text className="font-app-semibold text-[19px] text-primary dark:text-primary-dark">
          {label}
        </Text>
        <Text className="font-app-body text-[15px] leading-[21px] text-secondary dark:text-secondary-dark">
          {description}
        </Text>
      </View>
      <SelectionMark selected={selected} />
    </Pressable>
  );
}

export default function SetupScreen() {
  const [step, setStep] = useState(0);
  const [vehicleName, setVehicleName] = useState("");
  const [currency, setCurrency] = useState<SetupInput["currency"]>(
    useAppStore((state) => state.currency),
  );
  const [preset, setPreset] = useState<UnitPreset>("metric");
  const setup = useCompleteSetup();
  const { colors } = useAppTheme();

  const lastStep = step === steps.length - 1;
  const canContinue = vehicleName.trim().length > 0;
  const { title, description } = steps[step];

  useEffect(() => {
    if (step === 0) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!setup.isPending) setStep(step - 1);
      return true;
    });
    return () => subscription.remove();
  }, [step, setup.isPending]);

  function advance() {
    if (!canContinue || setup.isPending) return;
    if (lastStep) {
      setup.mutate({ vehicleName, currency, preset });
    } else {
      Keyboard.dismiss();
      setStep(step + 1);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: 32, paddingBottom: 28 }}
        >
          <View className="gap-[28px]">
            <View className="gap-[10px]">
              <View
                accessibilityRole="progressbar"
                accessibilityLabel="Setup progress"
                accessibilityValue={{ min: 1, max: steps.length, now: step + 1 }}
                className="flex-row gap-[6px]"
              >
                {steps.map(({ title }, index) => (
                  <View
                    key={title}
                    className={`h-[4px] flex-1 rounded-full ${
                      index <= step ? "bg-accent dark:bg-accent-dark" : "bg-track dark:bg-track-dark"
                    }`}
                  />
                ))}
              </View>
              <Text className="font-app-body text-[14px] text-secondary dark:text-secondary-dark">
                Step {step + 1} of {steps.length}
              </Text>
            </View>

            <View className="gap-[8px]">
              <Text accessibilityRole="header" className="font-app-semibold text-[30px] leading-[35px] text-primary dark:text-primary-dark">
                {title}
              </Text>
              <Text className="font-app-body text-[16px] leading-[22px] text-secondary dark:text-secondary-dark">
                {description}
              </Text>
            </View>

            {step === 0 && (
              <View className="gap-[8px]">
                <Text className="font-app-medium text-[16px] text-primary dark:text-primary-dark">
                  Vehicle name
                </Text>
                <TextInput
                  accessibilityLabel="Vehicle name"
                  value={vehicleName}
                  onChangeText={setVehicleName}
                  onSubmitEditing={advance}
                  placeholder="e.g. Corolla"
                  placeholderTextColor={colors.tertiary}
                  autoCapitalize="words"
                  returnKeyType="next"
                  className="min-h-[54px] rounded-[14px] border border-control-border bg-surface px-[16px] font-app-body text-[16px] text-primary dark:border-control-border-dark dark:bg-surface-dark dark:text-primary-dark"
                />
              </View>
            )}
            {step === 1 && (
              <View className="gap-[12px]">
                {currencies.map(({ value, label, description }) => (
                  <SetupOption
                    key={value}
                    label={label}
                    description={description}
                    selected={value === currency}
                    onPress={() => setCurrency(value)}
                  />
                ))}
              </View>
            )}
            {lastStep && (
              <>
                <View className="gap-[12px]">
                  {presets.map(({ value, label, description }) => (
                    <SetupOption
                      key={value}
                      label={label}
                      description={description}
                      selected={value === preset}
                      disabled={setup.isPending}
                      onPress={() => setPreset(value)}
                      icon={<PresetGauge preset={value} selected={value === preset} />}
                    />
                  ))}
                </View>
                <View className="flex-row gap-[12px] rounded-[14px] bg-panel px-[16px] py-[14px] dark:bg-panel-dark">
                  <LineIcon
                    size={22}
                    color={colors.accent}
                    path="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V8l-3-3"
                  />
                  <Text className="flex-1 font-app-body text-[15px] leading-[21px] text-strong-muted dark:text-strong-muted-dark">
                    Refuels are entered in gallons either way, since that is what the pump shows. You can switch a single refuel to litres.
                  </Text>
                </View>
              </>
            )}
          </View>

          <View className="mt-auto gap-[12px] pt-[28px]">
            {setup.isError && (
              <Text accessibilityRole="alert" className="font-app-body text-[16px] text-warning-text dark:text-warning-text-dark">
                Setup couldn’t be saved. Try again.
              </Text>
            )}
            <View className="flex-row gap-[12px]">
              {step > 0 && (
                <View className="flex-1">
                  <FlowButton
                    label="Back"
                    variant="outline"
                    disabled={setup.isPending}
                    onPress={() => setStep(step - 1)}
                  />
                </View>
              )}
              <View className="flex-[2]">
                <FlowButton
                  label={setup.isPending ? "Saving…" : lastStep ? "Start tracking" : "Continue"}
                  disabled={!canContinue || setup.isPending}
                  onPress={advance}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
