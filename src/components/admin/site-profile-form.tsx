"use client";

import { useActionState, useEffect, useRef, useState, type ReactElement } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Profile } from "@/content/types";
import { saveProfileAction } from "@/app/admin/actions/site";
import { initialActionState, type ActionState } from "@/lib/forms";
import { MediaUploader } from "./media-uploader";
import {
  SummaryGroup,
  SummaryItem,
  WizardActions,
  WizardPanel,
  WizardProgress,
  WizardStepHeader,
  firstErrorStepIndex,
  notSet,
  truncate,
  useWizardForm,
  type WizardStep,
} from "./wizard";
import {
  FieldError,
  FormMessage,
  RequiredMark,
  RequiredNote,
  adminButtonGhost,
  adminInput,
  adminLabel,
  adminTextarea,
} from "./ui";

interface SocialRow {
  key: string;
  label: string;
  href: string;
}

interface ProfileSnapshot {
  firstName: string;
  lastName: string;
  role: string;
  email: string;
  slogan: string;
  description: string;
  intro: string;
  availability: string;
  location: string;
  nationality: string;
  yearsOfExperience: string;
  whatsapp: string;
  timeZone: string;
  timeZoneLabel: string;
  coordinates: string;
  currentlyExploring: string;
  portraitSrc: string;
  portraitAlt: string;
}

interface SiteProfileFormProps {
  profile: Profile;
}

const STEPS: readonly WizardStep[] = [
  { id: "identity", title: "Identity", description: "Name, role and public contact details." },
  { id: "about", title: "About", description: "Meta description, intro and availability." },
  { id: "place", title: "Place & presence", description: "Location, time zone and what you are exploring." },
  { id: "portrait", title: "Portrait", description: "The hero and about portrait image." },
  { id: "socials", title: "Social links", description: "Labels and URLs for your social profiles." },
  { id: "review", title: "Review & save", description: "Check the details below, then save your profile." },
];

const SOCIALS_STEP = 4;

function snapshotFromProfile(profile: Profile): ProfileSnapshot {
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    role: profile.role,
    email: profile.email,
    slogan: profile.slogan,
    description: profile.description,
    intro: profile.intro,
    availability: profile.availability,
    location: profile.location,
    nationality: profile.nationality,
    yearsOfExperience: profile.yearsOfExperience,
    whatsapp: profile.whatsapp,
    timeZone: profile.timeZone,
    timeZoneLabel: profile.timeZoneLabel,
    coordinates: profile.coordinates,
    currentlyExploring: profile.currentlyExploring,
    portraitSrc: profile.portrait.src,
    portraitAlt: profile.portrait.alt,
  };
}

function snapshotFromForm(form: HTMLFormElement): ProfileSnapshot {
  const data = new FormData(form);
  const read = (key: string): string => {
    const value = data.get(key);
    return typeof value === "string" ? value : "";
  };
  return {
    firstName: read("firstName"),
    lastName: read("lastName"),
    role: read("role"),
    email: read("email"),
    slogan: read("slogan"),
    description: read("description"),
    intro: read("intro"),
    availability: read("availability"),
    location: read("location"),
    nationality: read("nationality"),
    yearsOfExperience: read("yearsOfExperience"),
    whatsapp: read("whatsapp"),
    timeZone: read("timeZone"),
    timeZoneLabel: read("timeZoneLabel"),
    coordinates: read("coordinates"),
    currentlyExploring: read("currentlyExploring"),
    portraitSrc: read("portraitSrc"),
    portraitAlt: read("portraitAlt"),
  };
}

export function SiteProfileForm({ profile }: SiteProfileFormProps): ReactElement {
  const [state, action] = useActionState<ActionState, FormData>(saveProfileAction, initialActionState);
  const errors = state.fieldErrors ?? {};
  const nextKey = useRef(0);
  const wizard = useWizardForm(STEPS);
  const { formRef, goTo } = wizard;
  const [snapshot, setSnapshot] = useState<ProfileSnapshot>(() => snapshotFromProfile(profile));

  const [socials, setSocials] = useState<SocialRow[]>(() => {
    const initial = profile.socials.length > 0 ? profile.socials : [{ label: "GitHub", href: null }, { label: "LinkedIn", href: null }];
    return initial.map((social, index) => ({
      key: `social-${index}`,
      label: social.label,
      href: social.href ?? "",
    }));
  });

  useEffect(() => {
    const keys = Object.keys(state.fieldErrors ?? {});
    if (keys.length === 0) return;
    if (keys.some((key) => key.startsWith("socials."))) {
      goTo(SOCIALS_STEP);
      return;
    }
    const target = firstErrorStepIndex(formRef.current, state.fieldErrors, STEPS);
    if (target >= 0) goTo(target);
  }, [state.fieldErrors, formRef, goTo]);

  useEffect(() => {
    if (!wizard.isReview) return;
    const form = formRef.current;
    if (!form) return;
    setSnapshot(snapshotFromForm(form));
  }, [wizard.isReview, formRef]);

  const updateSocial = (key: string, field: "label" | "href", value: string): void => {
    setSocials((rows) => rows.map((row) => (row.key === key ? { ...row, [field]: value } : row)));
  };

  const addSocial = (): void => {
    nextKey.current += 1;
    setSocials((rows) => [...rows, { key: `social-new-${nextKey.current}`, label: "", href: "" }]);
  };

  const removeSocial = (key: string): void => {
    setSocials((rows) => rows.filter((row) => row.key !== key));
  };

  const visibleSocials = socials.filter((row) => row.label.trim() !== "" || row.href.trim() !== "");

  return (
    <form ref={formRef} action={action} noValidate className="space-y-4">
      <FormMessage error={state.error} success={state.success} />
      <RequiredNote />
      <WizardProgress steps={STEPS} current={wizard.index} onSelect={wizard.goTo} />
      {wizard.current && !wizard.isReview ? (
        <WizardStepHeader step={wizard.current} index={wizard.index} total={STEPS.length} />
      ) : null}

      <WizardPanel stepId="identity" active={wizard.index === 0}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-firstName" className={adminLabel}>
              First name
              <RequiredMark />
            </label>
            <input
              id="profile-firstName"
              name="firstName"
              type="text"
              required
              maxLength={80}
              defaultValue={profile.firstName}
              className={adminInput}
            />
            <FieldError message={errors.firstName} />
          </div>
          <div>
            <label htmlFor="profile-lastName" className={adminLabel}>
              Last name
            </label>
            <input
              id="profile-lastName"
              name="lastName"
              type="text"
              maxLength={80}
              defaultValue={profile.lastName}
              className={adminInput}
            />
            <FieldError message={errors.lastName} />
          </div>
          <div>
            <label htmlFor="profile-role" className={adminLabel}>
              Role
              <RequiredMark />
            </label>
            <input
              id="profile-role"
              name="role"
              type="text"
              required
              maxLength={120}
              defaultValue={profile.role}
              placeholder="Software engineer"
              className={adminInput}
            />
            <FieldError message={errors.role} />
          </div>
          <div>
            <label htmlFor="profile-slogan" className={adminLabel}>
              Slogan
            </label>
            <input
              id="profile-slogan"
              name="slogan"
              type="text"
              maxLength={200}
              defaultValue={profile.slogan}
              placeholder="Short one-liner shown in the footer"
              className={adminInput}
            />
            <FieldError message={errors.slogan} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="profile-email" className={adminLabel}>
              Public email
              <RequiredMark />
            </label>
            <input
              id="profile-email"
              name="email"
              type="email"
              required
              maxLength={200}
              defaultValue={profile.email}
              placeholder="you@example.com"
              className={adminInput}
            />
            <FieldError message={errors.email} />
            <p className="mt-1.5 text-xs text-muted">
              Replacing the placeholder address removes the “Placeholder email” note on the contact page.
            </p>
          </div>
        </div>
      </WizardPanel>

      <WizardPanel stepId="about" active={wizard.index === 1}>
        <div>
          <label htmlFor="profile-description" className={adminLabel}>
            Meta description
            <RequiredMark />
          </label>
          <textarea
            id="profile-description"
            name="description"
            rows={2}
            required
            maxLength={300}
            defaultValue={profile.description}
            className={adminTextarea}
          />
          <FieldError message={errors.description} />
          <p className="mt-1.5 text-xs text-muted">Used for search and social previews. Around 150–160 characters works best.</p>
        </div>
        <div>
          <label htmlFor="profile-intro" className={adminLabel}>
            Intro
          </label>
          <textarea
            id="profile-intro"
            name="intro"
            rows={4}
            maxLength={1200}
            defaultValue={profile.intro}
            className={adminTextarea}
          />
          <FieldError message={errors.intro} />
          <p className="mt-1.5 text-xs text-muted">The short introduction shown on the home page.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-availability" className={adminLabel}>
              Availability
            </label>
            <input
              id="profile-availability"
              name="availability"
              type="text"
              maxLength={160}
              defaultValue={profile.availability}
              placeholder="Available for select opportunities"
              className={adminInput}
            />
            <FieldError message={errors.availability} />
          </div>
          <div>
            <label htmlFor="profile-location" className={adminLabel}>
              Location
            </label>
            <input
              id="profile-location"
              name="location"
              type="text"
              maxLength={120}
              defaultValue={profile.location}
              placeholder="Kenya · Remote"
              className={adminInput}
            />
            <FieldError message={errors.location} />
          </div>
        </div>
      </WizardPanel>

      <WizardPanel stepId="place" active={wizard.index === 2}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-nationality" className={adminLabel}>
              Nationality
            </label>
            <input
              id="profile-nationality"
              name="nationality"
              type="text"
              maxLength={80}
              defaultValue={profile.nationality}
              placeholder="Kenyan"
              className={adminInput}
            />
            <FieldError message={errors.nationality} />
          </div>
          <div>
            <label htmlFor="profile-yearsOfExperience" className={adminLabel}>
              Years of experience
            </label>
            <input
              id="profile-yearsOfExperience"
              name="yearsOfExperience"
              type="text"
              maxLength={40}
              defaultValue={profile.yearsOfExperience}
              placeholder="5+ years"
              className={adminInput}
            />
            <FieldError message={errors.yearsOfExperience} />
          </div>
          <div>
            <label htmlFor="profile-whatsapp" className={adminLabel}>
              WhatsApp
            </label>
            <input
              id="profile-whatsapp"
              name="whatsapp"
              type="tel"
              maxLength={40}
              defaultValue={profile.whatsapp}
              placeholder="+254 700 000 000"
              className={adminInput}
            />
            <FieldError message={errors.whatsapp} />
          </div>
          <div>
            <label htmlFor="profile-timeZone" className={adminLabel}>
              Time zone (IANA)
            </label>
            <input
              id="profile-timeZone"
              name="timeZone"
              type="text"
              maxLength={80}
              defaultValue={profile.timeZone}
              placeholder="Africa/Nairobi"
              className={adminInput}
            />
            <FieldError message={errors.timeZone} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="profile-timeZoneLabel" className={adminLabel}>
                Zone label
              </label>
              <input
                id="profile-timeZoneLabel"
                name="timeZoneLabel"
                type="text"
                maxLength={20}
                defaultValue={profile.timeZoneLabel}
                placeholder="EAT"
                className={adminInput}
              />
              <FieldError message={errors.timeZoneLabel} />
            </div>
            <div>
              <label htmlFor="profile-coordinates" className={adminLabel}>
                Coordinates
              </label>
              <input
                id="profile-coordinates"
                name="coordinates"
                type="text"
                maxLength={60}
                defaultValue={profile.coordinates}
                placeholder="01°17′S / 36°49′E"
                className={adminInput}
              />
              <FieldError message={errors.coordinates} />
            </div>
          </div>
          <div>
            <label htmlFor="profile-currentlyExploring" className={adminLabel}>
              Currently exploring
            </label>
            <input
              id="profile-currentlyExploring"
              name="currentlyExploring"
              type="text"
              maxLength={160}
              defaultValue={profile.currentlyExploring}
              placeholder="Applied AI & orchestration"
              className={adminInput}
            />
            <FieldError message={errors.currentlyExploring} />
          </div>
        </div>
      </WizardPanel>

      <WizardPanel stepId="portrait" active={wizard.index === 3}>
        <MediaUploader
          name="portraitSrc"
          altName="portraitAlt"
          initialUrl={profile.portrait.src}
          initialAlt={profile.portrait.alt}
          label="Portrait image"
          hint="Shown in the hero and about sections. Upload a new file or paste an existing /media/… path or https:// URL."
          required
          altRequired
        />
        <FieldError message={errors.portraitSrc} />
        <FieldError message={errors.portraitAlt} />
      </WizardPanel>

      <WizardPanel stepId="socials" active={wizard.index === 4}>
        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className={adminLabel}>Social links</span>
            <button type="button" onClick={addSocial} className={`${adminButtonGhost} min-h-9 px-3.5 py-1.5 text-xs`}>
              <Plus size={13} aria-hidden /> Add link
            </button>
          </div>
          {socials.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line bg-paper/50 px-4 py-3 text-sm text-muted">
              No social links yet. Use “Add link” to add one.
            </p>
          ) : (
            <div className="space-y-3">
              {socials.map((social, index) => (
                <div key={social.key} className="rounded-xl border border-line bg-paper/60 p-3">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    <div className="sm:w-44">
                      <label htmlFor={`social-label-${social.key}`} className="sr-only">
                        Link label
                      </label>
                      <input
                        id={`social-label-${social.key}`}
                        name="socialLabel"
                        type="text"
                        maxLength={40}
                        required={Boolean(social.href.trim())}
                        aria-required={Boolean(social.href.trim()) || undefined}
                        value={social.label}
                        onChange={(event) => updateSocial(social.key, "label", event.target.value)}
                        placeholder="GitHub"
                        className={adminInput}
                      />
                      <FieldError message={errors[`socials.${index}.label`]} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <label htmlFor={`social-href-${social.key}`} className="sr-only">
                        Link URL
                      </label>
                      <input
                        id={`social-href-${social.key}`}
                        name="socialHref"
                        type="url"
                        maxLength={500}
                        pattern={"https?://[^\\s]+"}
                        value={social.href}
                        onChange={(event) => updateSocial(social.key, "href", event.target.value)}
                        placeholder="https://github.com/username — leave empty to show as coming soon"
                        className={adminInput}
                      />
                      <FieldError message={errors[`socials.${index}.href`]} />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSocial(social.key)}
                      aria-label={`Remove ${social.label || "social"} link`}
                      className={`${adminButtonGhost} min-h-10 shrink-0 px-3 text-muted hover:border-ember/40 hover:text-ember`}
                    >
                      <Trash2 size={14} aria-hidden />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="mt-2 text-xs text-muted">
            Links with an empty URL are kept but shown as “coming soon” on the site. Leave a row blank to drop it when saving.
          </p>
        </div>
      </WizardPanel>

      <WizardPanel stepId="review" active={wizard.isReview}>
        <header>
          <h2 className="display text-xl">Review &amp; save</h2>
        </header>
        <div className="grid gap-2 xl:grid-cols-2 [&_dl]:xl:grid-cols-2">
        <SummaryGroup title="Identity" onEdit={() => wizard.goTo(0)}>
          <SummaryItem label="First name">{notSet(snapshot.firstName)}</SummaryItem>
          <SummaryItem label="Last name">{notSet(snapshot.lastName)}</SummaryItem>
          <SummaryItem label="Role">{notSet(snapshot.role)}</SummaryItem>
          <SummaryItem label="Public email">{notSet(snapshot.email)}</SummaryItem>
          <SummaryItem label="Slogan">{notSet(snapshot.slogan)}</SummaryItem>
        </SummaryGroup>
        <SummaryGroup title="About" onEdit={() => wizard.goTo(1)}>
          <SummaryItem label="Meta description" wide>
            {notSet(truncate(snapshot.description, 180))}
          </SummaryItem>
          <SummaryItem label="Intro" wide>
            {notSet(truncate(snapshot.intro, 180))}
          </SummaryItem>
          <SummaryItem label="Availability">{notSet(snapshot.availability)}</SummaryItem>
          <SummaryItem label="Location">{notSet(snapshot.location)}</SummaryItem>
        </SummaryGroup>
        <SummaryGroup title="Place & presence" onEdit={() => wizard.goTo(2)}>
          <SummaryItem label="Nationality">{notSet(snapshot.nationality)}</SummaryItem>
          <SummaryItem label="Years of experience">{notSet(snapshot.yearsOfExperience)}</SummaryItem>
          <SummaryItem label="WhatsApp">{notSet(snapshot.whatsapp)}</SummaryItem>
          <SummaryItem label="Time zone (IANA)">{notSet(snapshot.timeZone)}</SummaryItem>
          <SummaryItem label="Zone label">{notSet(snapshot.timeZoneLabel)}</SummaryItem>
          <SummaryItem label="Coordinates">{notSet(snapshot.coordinates)}</SummaryItem>
          <SummaryItem label="Currently exploring">{notSet(snapshot.currentlyExploring)}</SummaryItem>
        </SummaryGroup>
        <SummaryGroup title="Portrait" onEdit={() => wizard.goTo(3)}>
          <SummaryItem label="Portrait image">{notSet(snapshot.portraitSrc)}</SummaryItem>
          <SummaryItem label="Alt text">{notSet(snapshot.portraitAlt)}</SummaryItem>
        </SummaryGroup>
        <SummaryGroup title="Social links" onEdit={() => wizard.goTo(4)}>
          <SummaryItem label="Links" wide>
            {visibleSocials.length === 0 ? (
              <span className="text-muted">No links</span>
            ) : (
              <ul className="space-y-1">
                {visibleSocials.map((row) => (
                  <li key={row.key}>
                    <span className="font-medium text-ink">{notSet(row.label)}</span>
                    {" — "}
                    <span className="break-all text-muted">{row.href.trim() || "coming soon"}</span>
                  </li>
                ))}
              </ul>
            )}
          </SummaryItem>
        </SummaryGroup>
        </div>
      </WizardPanel>

      <WizardActions
        canBack={wizard.index > 0}
        onBack={wizard.back}
        onNext={wizard.next}
        isReview={wizard.isReview}
        submitLabel="Save profile"
        pendingLabel="Saving…"
      />
    </form>
  );
}
