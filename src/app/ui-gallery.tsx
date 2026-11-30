import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Banner,
  BottomSheet,
  Button,
  ChoiceCard,
  Divider,
  Fill,
  Icon,
  IconButton,
  Inline,
  InputRow,
  ListRow,
  MetricTile,
  Panel,
  ProgressBar,
  RangeBar,
  Screen,
  ScreenHeader,
  Section,
  SegmentedControl,
  SelectionIndicator,
  Stack,
  StatusDot,
  TabBar,
  Text,
  UnitChip,
  ValueWithUnit,
  VehicleTrigger,
  iconNames,
  type TextTone,
  type TextVariant,
} from "../components/ui";

const typography = {
  hero: "8.1",
  title: "Settings",
  vehicle: "Corolla",
  heading: "Display units",
  body: "Consumption",
  value: "L/100 km",
  secondary: "Last drive today",
  caption: "Calculated",
  footnote: "Per gallon",
  tile: "612",
  input: "42.6",
  subtitle: "New drive",
  sheetTitle: "Choose vehicle",
  heroUnit: "L/100 km",
} satisfies Record<TextVariant, string>;

const textTones = ["primary", "value", "secondary", "muted", "inverse", "good", "ac", "warning", "error"] as const satisfies readonly TextTone[];
const periods = [{ label: "Week", value: "week" }, { label: "Month", value: "month" }, { label: "Year", value: "year" }] as const;
const air = [{ label: "On", value: "on" }, { label: "Off", value: "off" }] as const;

export default function UiGallery() {
  const router = useRouter();
  const [sheet, setSheet] = useState(false);
  const [period, setPeriod] = useState<(typeof periods)[number]["value"]>("month");
  const [ac, setAc] = useState<(typeof air)[number]["value"]>("off");
  const [selected, setSelected] = useState("metric");
  const [activeTab, setActiveTab] = useState("summary");
  const [distance, setDistance] = useState("42.6");
  const [hours, setHours] = useState("1");
  const [minutes, setMinutes] = useState("05");
  const [speed, setSpeed] = useState("39.3");

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  return (
    <Screen>
      <ScreenHeader title="Design system" subtitle="Fuelytics V2 gallery" onBack={goBack} />
      <Section heading="Text">
        <Panel>
          <Stack gap="small">
            {(Object.keys(typography) as TextVariant[]).map((variant) => (
              <Inline key={variant} justify="between" wrap>
                <Text variant="caption">{variant}</Text>
                <Text variant={variant}>{typography[variant]}</Text>
              </Inline>
            ))}
            <Divider />
            <Inline wrap>
              {textTones.map((tone) => tone === "inverse" ? (
                <Button key={tone} label={tone} onPress={() => setSheet(true)} size="compact" />
              ) : (
                <Text key={tone} tone={tone}>{tone}</Text>
              ))}
            </Inline>
          </Stack>
        </Panel>
      </Section>

      <Section heading="Icons">
        <Panel>
          <Inline gap="normal" wrap>
            {iconNames.map((name) => (
              <Inline gap="tight" key={name}>
                <Icon name={name} />
                <Text variant="caption">{name}</Text>
              </Inline>
            ))}
          </Inline>
        </Panel>
      </Section>

      <Section heading="Buttons">
        <Stack gap="small">
          <Button label="Primary" onPress={() => setSheet(true)} />
          <Button label="Secondary" variant="secondary" onPress={() => setSheet(true)} />
          <Button label="Destructive" variant="destructive" onPress={() => setSheet(true)} icon="trash" />
          <Button label="Ghost" variant="ghost" onPress={() => setSheet(true)} />
          <Button label="Disabled compact" size="compact" disabled onPress={() => setSheet(true)} />
          <Inline>
            <IconButton icon="plus" accessibilityLabel="Open gallery sheet" onPress={() => setSheet(true)} />
            <IconButton icon="close" variant="sheet" accessibilityLabel="Open gallery sheet" onPress={() => setSheet(true)} />
            <IconButton icon="chevronLeft" variant="ghost" accessibilityLabel="Open gallery sheet" onPress={() => setSheet(true)} />
            <IconButton icon="chevronRight" variant="ghost" accessibilityLabel="Next period" disabled onPress={() => {}} />
          </Inline>
        </Stack>
      </Section>

      <Section heading="Panels and list rows" description="Values, navigation, records and status.">
        <Stack gap="medium">
          <Panel padding="list">
            <ListRow label="Distance" value="km" chevron divider onPress={() => setSheet(true)} />
            <ListRow label="Corolla" value="active" status="good" divider />
            <ListRow label="Yaris" value="archived" status="archived" labelTone="secondary" divider />
            <ListRow variant="record" label="18.4 km in 32 min" detail="Drive at 08:15, AC on" detailIcon="acOn" icon="drive" value="7.6" valueDetail="L/100 km" divider onPress={() => setSheet(true)} />
            <ListRow label="Export backup" detail="Save a copy or move to a new phone" icon="export" iconTone="value" divider />
            <ListRow variant="metric" label="60 to 90" value="6.4" status="good" middle={<ProgressBar tone="highlight" fraction={0.53} />} />
          </Panel>
          <Panel variant="outline" padding="list">
            <ListRow variant="outline" label="Fuel used on this drive" status="good" trailing={<ValueWithUnit variant="result" value="3.3" unit="L" />} />
          </Panel>
          <Panel variant="raised"><Text>Raised panel</Text></Panel>
        </Stack>
      </Section>

      <Section heading="Selections">
        <Stack gap="medium">
          <SegmentedControl options={periods} value={period} onChange={setPeriod} accessibilityLabel="Period type" />
          <Panel padding="list">
            <ListRow label="Air conditioning" trailing={<SegmentedControl variant="inline" options={air} value={ac} onChange={setAc} accessibilityLabel="Air conditioning" />} />
          </Panel>
          <ChoiceCard label="Metric" description="km, litres, L/100 km, km/h" selected={selected === "metric"} onPress={() => setSelected("metric")} />
          <ChoiceCard label="US" description="miles, gallons, mpg, mph" selected={selected === "us"} onPress={() => setSelected("us")} />
          <Inline>
            <UnitChip label="gal" />
            <UnitChip label="L/100 km" onPress={() => setSheet(true)} />
            <UnitChip label="km/h" disabled onPress={() => setSheet(true)} />
          </Inline>
          <Inline>
            <StatusDot accessibilityLabel="Good" />
            <StatusDot tone="archived" accessibilityLabel="Archived" />
            <StatusDot tone="warning" accessibilityLabel="Warning" />
            <StatusDot tone="error" accessibilityLabel="Error" />
          </Inline>
        </Stack>
      </Section>

      <Section heading="Metrics">
        <Stack gap="panel">
          <ValueWithUnit variant="hero" value="8.1" unit="L/100 km" />
          <RangeBar band={{ start: 0.295, end: 0.56 }} marker={0.405} accessibilityLabel="Average 8.1. Range 5.9 to 11.2 litres per 100 km" />
          <RangeBar accessibilityLabel="No drives in range" />
          <Inline align="stretch">
            <MetricTile label="Distance" value="612" unit="km" />
            <MetricTile label="Driving time" value="14:20" unit="h" />
          </Inline>
          <Inline>
            <ValueWithUnit value="8.9" unit="L/100 km" />
            <ValueWithUnit variant="record" value="7.6" unit="L/100 km" stacked />
          </Inline>
          <ProgressBar fraction={0.74} tone="ac" accessibilityLabel="AC on" />
          <ProgressBar fraction={0.6} tone="muted" accessibilityLabel="AC off" />
          <ProgressBar fraction={0.9} accessibilityLabel="Under 30 kilometres per hour" />
        </Stack>
      </Section>

      <Section heading="Input rows" description="Controlled values, calculated details and messages.">
        <Panel padding="list">
          <InputRow label="Distance" field={{ value: distance, onChangeText: setDistance }} unit={{ label: "km", onPress: () => setSheet(true) }} divider />
          <InputRow label="Driving time" fields={[
            { value: hours, onChangeText: setHours, accessibilityLabel: "Hours", inputMode: "numeric", suffix: "h" },
            { value: minutes, onChangeText: setMinutes, accessibilityLabel: "Minutes", inputMode: "numeric", suffix: "min" },
          ]} divider />
          <InputRow label="Average speed" field={{ value: speed, onChangeText: setSpeed }} calculated unit={{ label: "km/h" }} warning="Check this value against the trip computer." divider />
          <InputRow label="Total price" field={{ value: "", onChangeText: () => {}, size: "wide" }} prefix="S/" error="Enter a total price." divider />
          <InputRow label="Vehicle name" field={{ value: "Corolla", onChangeText: () => {}, size: "name", inputMode: "text" }} disabled />
        </Panel>
      </Section>

      <Section heading="Banners and headers" variant="group">
        <Stack gap="medium">
          <Banner title="Check the total price" message="This is far above your recent price. You can still save it as it is." />
          <Banner tone="error" title="Backup failed" message="Try again." />
          <ScreenHeader title="Settings" variant="page" />
          <Inline justify="between" align="start">
            <VehicleTrigger name="Corolla" detail="Last drive today" onPress={() => setSheet(true)} expanded={sheet} />
            <IconButton icon="plus" accessibilityLabel="Open gallery sheet" onPress={() => setSheet(true)} />
          </Inline>
          <VehicleTrigger name="Corolla" variant="compact" onPress={() => setSheet(true)} expanded={sheet} />
        </Stack>
      </Section>

      <Section heading="Navigation">
        <TabBar
          safeArea={false}
          activeKey={activeTab}
          items={[
            { key: "summary", label: "Summary", icon: "summary", onPress: () => setActiveTab("summary") },
            { key: "history", label: "History", icon: "history", onPress: () => setActiveTab("history") },
            { key: "settings", label: "Settings", icon: "settings", onPress: () => setActiveTab("settings") },
          ]}
        />
        <Button label="Open bottom sheet" onPress={() => setSheet(true)} />
      </Section>

      <BottomSheet title="Choose vehicle" visible={sheet} onClose={() => setSheet(false)}>
        <Panel variant="sheet" padding="list">
          <ListRow variant="choice" label="Corolla" detail="Last drive today" selected onPress={() => setSheet(false)} trailing={<SelectionIndicator selected />} divider />
          <ListRow variant="choice" label="RAV4" detail="Last drive Nov 21" selected={false} onPress={() => setSheet(false)} trailing={<SelectionIndicator selected={false} />} />
        </Panel>
        <Text variant="secondary">One archived vehicle is hidden. You can restore it in Settings.</Text>
        <Inline align="stretch">
          <Fill><Button label="Manage vehicles" variant="secondary" size="compact" onPress={() => setSheet(false)} /></Fill>
          <Fill><Button label="Add vehicle" size="compact" onPress={() => setSheet(false)} /></Fill>
        </Inline>
      </BottomSheet>
    </Screen>
  );
}
