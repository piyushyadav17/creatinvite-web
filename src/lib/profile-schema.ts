import { z } from "zod";
export const profileSchema = z.object({
  firstName: z.string().trim().min(1,"First name is required.").max(60,"First name is too long."),
  lastName: z.string().trim().max(60,"Last name is too long."),
  mobile: z.string().trim().refine(v=>!v || /^\+?[0-9]{7,15}$/.test(v),"Enter a valid mobile number (7–15 digits, optional +)."),
  gender: z.enum(["male","female","other","prefer_not_to_say"],{error:"Select a gender."})
});
export type ProfileInput = {firstName:string;lastName:string;mobile:string;gender:string};
export const genderOptions = [["male","Male"],["female","Female"],["other","Other"],["prefer_not_to_say","Prefer not to say"]] as const;
