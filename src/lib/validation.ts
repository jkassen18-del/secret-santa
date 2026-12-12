import { z } from "zod";
const password=z.string().min(12).max(72).refine(value=>new TextEncoder().encode(value).length<=72,"Password must be no more than 72 bytes.");
export const setupSchema=z.object({email:z.string().trim().email().max(254),password});
export const loginSchema=z.object({email:z.string().trim().email().max(254),password:z.string().min(1).max(72)});
const assignmentSchema=z.object({giverIndex:z.number().int().min(0).max(99),receiverIndex:z.number().int().min(0).max(99)});
export const createListSchema=z.object({name:z.string().trim().min(2).max(80),participants:z.array(z.string().trim().min(1).max(80)).min(2).max(100),mode:z.enum(["random","rigged"]),assignments:z.array(assignmentSchema).optional(),budgetAmount:z.number().int().min(0).max(100000000).nullable().optional(),currency:z.enum(["ZAR","USD","GBP","EUR","AUD"]).default("ZAR"),eventDate:z.string().date().nullable().optional()}).superRefine((value,ctx)=>{
 const normalized=value.participants.map(n=>n.toLocaleLowerCase("en"));if(new Set(normalized).size!==normalized.length)ctx.addIssue({code:"custom",path:["participants"],message:"Participant names must be unique."});
 if(value.mode==="rigged"){const pins=value.assignments??[];if(pins.length>value.participants.length||pins.some(pair=>pair.giverIndex>=value.participants.length||pair.receiverIndex>=value.participants.length))ctx.addIssue({code:"custom",path:["assignments"],message:"Pinned matches must reference people in the list."});}
});
export const regenerateSchema=z.object({mode:z.enum(["random","rigged"]).default("random"),assignments:z.array(assignmentSchema).optional()});
export const listSettingsSchema=z.object({budgetAmount:z.number().int().min(0).max(100000000).nullable(),currency:z.enum(["ZAR","USD","GBP","EUR","AUD"]),eventDate:z.string().date().nullable(),wishlistEnabled:z.boolean(),trackerEnabled:z.boolean()});
export const giftStatusSchema=z.object({participantId:z.string().uuid(),status:z.enum(["not_started","shopping","wrapped","ready"])});
