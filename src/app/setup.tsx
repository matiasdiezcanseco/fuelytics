import { useEffect, useState } from "react";
import { BackHandler, Keyboard } from "react-native";
import { Banner, Button, ChoiceCard, InputRow, Panel, Screen, ScreenHeader, Stack, Text } from "../components/ui";
import type { SetupInput, UnitPreset } from "../domain";
import { useCompleteSetup } from "../state/app-queries";
import { useAppStore } from "../state/app-store";

const steps = [
  {
    label: "Name your vehicle",
    title: "Name your first vehicle",
    description: "Choose a name you’ll recognize in the vehicle switcher.",
  },
  {
    label: "Choose your currency",
    title: "Choose your currency",
    description: "This labels the amounts you enter for Refuels.",
    backLabel: "Back to vehicle name",
  },
  {
    label: "Choose your units",
    title: "How do you read your car?",
    description: "This sets how numbers are shown and what the forms ask for. You can change each unit later in Settings.",
    backLabel: "Back to currency",
  },
];

const currencies = [
  { value: "PEN", label: "PEN", description: "Peruvian sol" },
  { value: "USD", label: "USD", description: "US dollar" },
] as const;

const presets = [
  { value: "metric", label: "Metric", description: "km, litres, L/100 km, km/h" },
  { value: "us", label: "US", description: "miles, gallons, mpg, mph" },
] as const;

export default function SetupScreen() {
  const [step, setStep] = useState(0);
  const [vehicleName, setVehicleName] = useState("");
  const [currency, setCurrency] = useState<SetupInput["currency"]>(
    useAppStore((state) => state.currency),
  );
  const [preset, setPreset] = useState<UnitPreset>("metric");
  const setup = useCompleteSetup();

  const lastStep = step === steps.length - 1;
  const canContinue = vehicleName.trim().length > 0;
  const { label, title, description, backLabel } = steps[step];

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
    <Screen
      variant="form"
      avoidKeyboard
      footer={(
        <Button
          label={setup.isPending ? "Saving…" : lastStep ? "Start tracking" : "Continue"}
          disabled={!canContinue || setup.isPending}
          onPress={advance}
        />
      )}
    >
      <ScreenHeader
        title="Set up Fuelytics"
        subtitle={`${step + 1}/${steps.length} ${label}`}
        onBack={step > 0 ? () => setStep(step - 1) : undefined}
        backLabel={backLabel}
        backDisabled={setup.isPending}
      />
      <Stack gap="medium">
        <Text accessibilityRole="header" variant="title">{title}</Text>
        <Text tone="secondary">{description}</Text>
      </Stack>

      {step === 0 && (
        <Panel padding="list">
          <InputRow
            label="Vehicle name"
            field={{
              size: "name",
              value: vehicleName,
              onChangeText: setVehicleName,
              onSubmitEditing: advance,
              placeholder: "e.g. Corolla",
              autoCapitalize: "words",
              inputMode: "text",
              returnKeyType: "next",
              selectTextOnFocus: false,
            }}
          />
        </Panel>
      )}
      {step === 1 && (
        <Stack gap="medium">
          {currencies.map(({ value, label, description }) => (
            <ChoiceCard
              key={value}
              label={label}
              description={description}
              selected={value === currency}
              onPress={() => setCurrency(value)}
            />
          ))}
        </Stack>
      )}
      {lastStep && (
        <>
          <Stack gap="medium">
            {presets.map(({ value, label, description }) => (
              <ChoiceCard
                key={value}
                label={label}
                description={description}
                selected={value === preset}
                disabled={setup.isPending}
                onPress={() => setPreset(value)}
              />
            ))}
          </Stack>
          <Banner tone="info" message="Refuels are entered in gallons either way, as the pump shows them." />
        </>
      )}
      {setup.isError && <Banner tone="error" message="Setup couldn’t be saved. Try again." />}
    </Screen>
  );
}
