import { useEffect, useRef, type RefObject } from "react";
import { AppState, Keyboard } from "react-native";
import type { InputField, TextInputHandle } from "./ui";

export type ChainLink = {
  ref: RefObject<TextInputHandle | null>;
  /** Leave the field out of the chain, for example while its value is calculated. */
  skip?: boolean;
};

const reopenDelayMs = 100;

type ChainFieldProps = Pick<InputField, "ref" | "returnKeyType" | "submitBehavior" | "onSubmitEditing">;

/**
 * Walks the user through a form's text fields in order. The keyboard's action key moves to the
 * next field, and so does hiding the keyboard while a field is still focused, so a quick entry
 * never needs a tap between fields. Skipped fields are passed over.
 */
export function useFieldChain(links: readonly ChainLink[]) {
  const latest = useRef(links);
  latest.current = links;

  function nextIndex(index: number) {
    return latest.current.findIndex((link, candidate) => candidate > index && !link.skip);
  }

  function focusAfter(index: number) {
    const next = nextIndex(index);
    if (next === -1) Keyboard.dismiss();
    else latest.current[next].ref.current?.focus();
  }

  const focusAfterRef = useRef(focusAfter);
  focusAfterRef.current = focusAfter;

  useEffect(() => {
    let pending: ReturnType<typeof setTimeout> | undefined;
    // Keyboard.dismiss() blurs the field first, so only a user hiding the keyboard gets here
    // with a field still focused.
    const subscription = Keyboard.addListener("keyboardDidHide", () => {
      if (AppState.currentState !== "active") return;
      const index = latest.current.findIndex((link) => link.ref.current?.isFocused());
      if (index === -1) return;
      // Android ignores a request to show the keyboard while it is still closing.
      clearTimeout(pending);
      pending = setTimeout(() => focusAfterRef.current(index), reopenDelayMs);
    });
    return () => {
      clearTimeout(pending);
      subscription.remove();
    };
  }, []);

  return function chainField(index: number): ChainFieldProps {
    const last = nextIndex(index) === -1;
    return {
      ref: links[index].ref,
      returnKeyType: last ? "done" : "next",
      submitBehavior: last ? "blurAndSubmit" : "submit",
      onSubmitEditing: () => focusAfter(index),
    };
  };
}
