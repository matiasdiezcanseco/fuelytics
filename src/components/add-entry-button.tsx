import { useRouter } from "expo-router";
import { useState } from "react";
import { BottomSheet, Button, IconButton, ListRow, Panel } from "./ui";

export function AddEntryButton({ variant = "floating" }: { variant?: "floating" | "inline" } = {}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function close() {
    setOpen(false);
  }

  function openEntry(route: "/drive" | "/refuel") {
    close();
    router.push(route);
  }

  return (
    <>
      <IconButton
        icon="plus"
        accessibilityLabel="Add a drive or refuel"
        expanded={open}
        placement={variant}
        onPress={() => setOpen(true)}
      />
      <BottomSheet visible={open} title="Add entry" onClose={close}>
        <Panel variant="sheet" padding="list">
          <ListRow label="New drive" icon="drive" onPress={() => openEntry("/drive")} chevron divider />
          <ListRow label="New refuel" icon="refuel" onPress={() => openEntry("/refuel")} chevron />
        </Panel>
        <Button label="Cancel" variant="secondary" size="compact" onPress={close} />
      </BottomSheet>
    </>
  );
}
