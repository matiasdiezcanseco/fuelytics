import { space } from "../../theme";

export const gaps = { tight: 4, small: 8, medium: 10, normal: 12, panel: 18, form: 22, section: space.section } as const;
export type Gap = keyof typeof gaps;
