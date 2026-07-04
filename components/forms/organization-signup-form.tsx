"use client";

import Link from "next/link";
import { useFormState } from "react-dom";
import { organizationTypeOptions } from "@/lib/constants";
import { organizationSignupAction } from "@/lib/actions";
import { emptyState, firstError } from "@/lib/forms";
import { CheckboxField, FormField, Notice, SelectField, TextAreaField } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export function OrganizationSignupForm() {
  const [state, formAction] = useFormState(organizationSignupAction, emptyState);
  const values = state.values || {};

  return (
    <form action={formAction} className="space-y-6">
      {state.message ? <Notice tone="error">{state.message}</Notice> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Organization name" name="organizationName" defaultValue={(values.organizationName as string) || ""} error={firstError(state.errors, "organizationName")} />
        <SelectField label="Organization type" name="organizationType" defaultValue={(values.organizationType as string) || "COMPANY"} error={firstError(state.errors, "organizationType")}>
          {organizationTypeOptions.map((type) => (
            <option key={type.value} value={type.value}>{type.label}</option>
          ))}
        </SelectField>
      </div>
      <FormField label="Website optional" name="website" type="url" placeholder="https://example.org" defaultValue={(values.website as string) || ""} error={firstError(state.errors, "website")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Contact first name" name="contactFirstName" defaultValue={(values.contactFirstName as string) || ""} error={firstError(state.errors, "contactFirstName")} />
        <FormField label="Contact last name" name="contactLastName" defaultValue={(values.contactLastName as string) || ""} error={firstError(state.errors, "contactLastName")} />
      </div>
      <FormField label="Contact email" name="contactEmail" type="email" autoComplete="email" defaultValue={(values.contactEmail as string) || ""} error={firstError(state.errors, "contactEmail")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Password" name="password" type="password" autoComplete="new-password" error={firstError(state.errors, "password")} />
        <FormField label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" error={firstError(state.errors, "confirmPassword")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="City" name="city" defaultValue={(values.city as string) || ""} error={firstError(state.errors, "city")} />
        <FormField label="State" name="state" defaultValue={(values.state as string) || ""} error={firstError(state.errors, "state")} />
        <FormField label="Country" name="country" defaultValue={(values.country as string) || "United States"} error={firstError(state.errors, "country")} />
      </div>
      <TextAreaField label="Short description" name="description" defaultValue={(values.description as string) || ""} error={firstError(state.errors, "description")} />
      <CheckboxField
        name="reviewAcknowledged"
        label="I understand challenges must be reviewed before appearing publicly."
        defaultChecked={Boolean(values.reviewAcknowledged)}
        error={firstError(state.errors, "reviewAcknowledged")}
      />
      <CheckboxField
        name="accurate"
        label="I confirm this organization information is accurate."
        defaultChecked={Boolean(values.accurate)}
        error={firstError(state.errors, "accurate")}
      />
      <CheckboxField
        name="agree"
        label={
          <>
            I agree to the <Link href="/terms" className="font-semibold text-teal">terms</Link>.
          </>
        }
        defaultChecked={Boolean(values.agree)}
        error={firstError(state.errors, "agree")}
      />
      <SubmitButton pendingText="Creating account...">Create organization account</SubmitButton>
    </form>
  );
}
