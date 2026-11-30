import { createTabBarItems } from "./tab-navigation";

const state = {
  index: 0,
  routes: [
    { key: "summary-route", name: "index" },
    { key: "history-route", name: "history" },
  ],
};

test("a prevented History tab press leaves Summary selected", () => {
  const emit = jest.fn(() => ({ type: "tabPress", defaultPrevented: true }));
  const navigateToTab = jest.fn();
  const items = createTabBarItems({ state, emitter: { emit }, navigateToTab });

  items.find((item) => item.label === "History")?.onPress();

  expect(emit).toHaveBeenCalledWith({ type: "tabPress", target: "history-route", canPreventDefault: true });
  expect(navigateToTab).not.toHaveBeenCalled();
});

test("an allowed History tab press selects the History route", () => {
  const emit = jest.fn(() => ({ type: "tabPress", defaultPrevented: false }));
  const navigateToTab = jest.fn();
  const items = createTabBarItems({ state, emitter: { emit }, navigateToTab });

  items.find((item) => item.label === "History")?.onPress();

  expect(navigateToTab).toHaveBeenCalledWith("history-route");
});

test("reselecting Summary sends the press event without navigating again", () => {
  const emit = jest.fn(() => ({ type: "tabPress", defaultPrevented: false }));
  const navigateToTab = jest.fn();
  const items = createTabBarItems({ state, emitter: { emit }, navigateToTab });

  items.find((item) => item.label === "Summary")?.onPress();

  expect(emit).toHaveBeenCalledWith({ type: "tabPress", target: "summary-route", canPreventDefault: true });
  expect(navigateToTab).not.toHaveBeenCalled();
});
