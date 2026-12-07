"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormField } from "@/components/common/field";
import { PhoneInput } from "@/components/common/phone-input";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Provider } from "@/lib/api/types";
import { finishOnboarding, saveOnboardingStep } from "@/lib/onboarding/actions";
import { phoneSchema } from "@/lib/phone";
import { ReviewList, Wizard, type WizardResult, type WizardStep } from "./wizard";

const schema = z.object({
  companyName: z.string().trim().min(2, "Company name is required").max(200),
  legalName: z.string().trim().min(2, "Legal business name is required").max(200),
  ein: z.string().regex(/^\d{2}-?\d{7}$/, "Format: 12-3456789"),
  street: z.string().trim().min(3, "Business address is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().regex(/^[A-Za-z]{2}$/, "2-letter state"),
  zip: z.string().regex(/^\d{5}$/, "5-digit ZIP"),
  businessPhone: phoneSchema,
  consent: z.boolean().refine((v) => v, "Please confirm to continue"),
});
type Values = z.infer<typeof schema>;

/** API field names, mapped back to this form's fields so server errors land on the right input. */
const API_FIELDS: Record<string, keyof Values> = {
  displayName: "companyName", legalName: "legalName", ein: "ein", addressLine: "street", city: "city", state: "state",
  postalCode: "zip", phone: "businessPhone",
};

async function apply(v: Values): Promise<WizardResult> {
  const saved = await saveOnboardingStep({
    profile: {
      path: "/providers/me",
      body: {
        displayName: v.companyName, legalName: v.legalName, ein: v.ein, addressLine: v.street, city: v.city,
        state: v.state.toUpperCase(), postalCode: v.zip, phone: v.businessPhone,
      },
    },
  });
  if (!saved.ok) return { ...saved, fields: Object.fromEntries(Object.entries(saved.fields ?? {}).map(([k, m]) => [API_FIELDS[k] ?? k, m])) };
  return finishOnboarding();
}

/**
 * The required step after a fleet owner signs up: the company's legal
 * details. The dashboard stays closed until it's submitted.
 */
export function ProviderWizard({ provider }: { provider: Provider }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      companyName: provider.displayName, legalName: provider.legalName ?? "", ein: provider.ein ?? "", street: provider.addressLine ?? "",
      city: provider.city ?? "", state: provider.state ?? "", zip: provider.postalCode ?? "", businessPhone: provider.phone ?? "", consent: false,
    },
  });
  const reg = form.register;
  const e = form.formState.errors;
  const text = (id: keyof Values, label: string, props: React.ComponentProps<typeof Input> = {}, hint?: string) => (
    <FormField id={id} label={label} error={e[id] as never} hint={hint}><Input id={id} {...reg(id as never)} aria-invalid={!!e[id]} {...props} /></FormField>
  );

  const steps: WizardStep<Values>[] = [
    { id: "company", title: "Company details", description: "Must match your business registration.", fields: ["companyName", "legalName", "ein", "street", "city", "state", "zip", "businessPhone"], render: () => (<>
      {text("companyName", "Company name", { autoComplete: "organization" }, "Shown to riders and drivers")}
      {text("legalName", "Legal business name")}
      {text("ein", "EIN / tax ID", { placeholder: "12-3456789" })}
      {text("street", "Business address", { autoComplete: "street-address" })}
      <div className="grid grid-cols-[1fr_5rem_6rem] gap-3">{text("city", "City")}{text("state", "State", { maxLength: 2 })}{text("zip", "ZIP", { inputMode: "numeric" })}</div>
      <FormField id="businessPhone" label="Business phone" error={e.businessPhone}>
        <Controller name="businessPhone" control={form.control} render={({ field }) => <PhoneInput id="businessPhone" value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} aria-invalid={!!e.businessPhone} />} />
      </FormField>
    </>) },
    { id: "confirm", title: "Review and submit", description: "After approval you'll add vehicles with their registration and insurance, invite drivers and set driver pay.", fields: ["consent"], render: (f) => { const v = f.getValues(); return (<>
      <ReviewList rows={[["Company", v.companyName], ["Legal name", v.legalName], ["EIN", v.ein], ["Address", `${v.street}, ${v.city}, ${v.state?.toUpperCase()} ${v.zip}`], ["Business phone", v.businessPhone]]} />
      <div className="space-y-1">
        <div className="flex items-start gap-2"><Checkbox id="consent" checked={f.watch("consent")} onCheckedChange={(c) => f.setValue("consent", c === true, { shouldValidate: true })} /><Label htmlFor="consent" className="text-sm font-normal leading-snug">I am authorized to register this business and confirm the information is accurate.</Label></div>
        {e.consent && <p role="alert" className="text-xs text-destructive">{e.consent.message}</p>}
      </div>
    </>); } },
  ];

  return <Wizard form={form} steps={steps} onSubmit={apply} submitLabel="Submit application" doneTitle="Company application submitted" doneText="Thanks! Once we verify your business you can add vehicles, invite drivers and set driver pay." />;
}
