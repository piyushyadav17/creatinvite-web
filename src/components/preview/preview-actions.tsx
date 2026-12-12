"use client";
import { trackFunnel } from "@/lib/customer-funnel";

import {useRouter} from "next/navigation";
import {hasWorkingChanges} from "@/lib/confirm-new-design";
import {invitationMessage, whatsappUrl} from "@/lib/invitation-sharing";
import CopyTextButton from "@/components/copy-text-button";
import ActionDialog from "@/components/ui/action-dialog";
import {useConfirmation} from "@/components/confirmation-provider";
import { useRef, useState } from "react";
import OtpForm from "@/components/auth/otp-form";
import PublicLinkActions from "@/components/invitation/public-link-actions";
import { saveInvitation, autosaveInvitation, publishInvitation, unpublishInvitation } from "@/lib/invitation-actions";
import { customerProfileStatus } from "@/components/auth/otp-actions";
import Link from "next/link";
import { Download, MessageCircle, Save } from "lucide-react";
import { toast } from "sonner";
import {invitationLimitIssue} from "@/lib/invitation-limits";
import DraftLoading from "@/components/draft-loading";
import InvitationCard from "@/components/invitation-card";
import InvitationBook from "@/components/invitation/invitation-book";
import type {Template} from "@/lib/data";
import { sampleDraftFromTemplate, useDraftStore } from "@/lib/draft-store";
import { useTemplateDraft } from "@/lib/use-template-draft";

const DOWNLOADS = ["PNG", "JPG", "PDF"] as const;
type DownloadFormat = (typeof DOWNLOADS)[number];

function fileNameFor(names: string, format: DownloadFormat) {
  const safeName = names
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
  return `${safeName || "invitation"}.${format.toLowerCase()}`;
}

/**
 * `sampleTemplateId` set: a read-only sample of a gallery template that never
 * touches the working draft. Otherwise: the working draft with export and save.
 */
export default function PreviewActions({ sampleTemplate,galleryReturn="/templates" }: { sampleTemplate?: Template;galleryReturn?:string }) {
  return sampleTemplate ? (
    <TemplateSample template={sampleTemplate} galleryReturn={galleryReturn} />
  ) : (
    <DraftPreview />
  );
}

function TemplateSample({ template,galleryReturn }: { template: Template;galleryReturn:string }) {
  const confirm=useConfirmation();const router=useRouter();
  const startFromTemplate = useDraftStore((state) => state.startFromTemplate);

  return (
    <div className="mt-section-sm grid min-w-0 grid-cols-1 gap-section-sm lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="mx-auto w-full min-w-0 max-w-md">
        <InvitationCard draft={sampleDraftFromTemplate(template.id,template)} />
      </div>
      <div className="flex flex-col gap-gutter-md self-center rounded-xl border border-light-outline-variant bg-gold-tint p-gutter-lg">
        <h2 className="font-headline text-headline-sm">{template.name}</h2>
        <p className="font-body text-body-md leading-relaxed">
          This is a sample with placeholder text. Customize it to add your own names, date and venue, then download or share it.
        </p>
        <div className="flex flex-wrap gap-gutter-sm">
          <Link
            href={`/create/details?template=${template.id}`}
            onClick={async e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();if(hasWorkingChanges()&&!await confirm({title:"Start a new invitation?",description:"Your current working design will be replaced. Your saved copies remain available.",confirmLabel:"Start new design"}))return;startFromTemplate(template.id,template);trackFunnel("select_template");router.push("/create/details?template="+encodeURIComponent(template.id));}}
            className="inline-flex items-center justify-center rounded-full bg-light-primary px-gutter-lg py-3 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container"
          >
            Customize this template
          </Link>
          <Link
            href={galleryReturn}
            className="inline-flex items-center justify-center rounded-full border border-light-outline px-gutter-lg py-3 font-label text-label-lg transition-colors hover:bg-light-surface-container-low"
          >
            Browse templates
          </Link>
        </div>
      </div>
    </div>
  );
}

function DraftPreview() {
  const confirm=useConfirmation();
  const { draft, ready } = useTemplateDraft();
  const saveLock=useRef(false);
  const requestLock=useRef(false);
  const authIntent = useDraftStore(state => state.authIntent);
  const [saving,setSaving]=useState(false);
  const activeDraftId = useDraftStore((state) => state.activeDraftId);
  const savedDraft = useDraftStore((state) => state.cloudSaved?.id===state.activeDraftId?state.cloudSaved:null);
  const previewRef = useRef<HTMLDivElement>(null);
  const exportLock = useRef(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [initialProfile,setInitialProfile] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(false);
  const [exporting, setExporting] = useState<DownloadFormat | null>(null);

  const checkLimits = () => {
    const error = invitationLimitIssue(draft)?.message || (!draft.names.trim() ? "Enter the name or title of your invitation." : null);
    if (error) { toast.error(error); return false; }
    return true;
  };

  const message = invitationMessage(draft);

  const download = async (format: DownloadFormat) => {
    const element = previewRef.current;
    if (!element || exportLock.current || !checkLimits()) return;

    exportLock.current = true;

    setExporting(format);
    try {
      const {toJpeg,toPng}=await import("html-to-image");
      await document.fonts.ready;
      await Promise.all(Array.from(element.querySelectorAll("img"), (image) => image.decode()));
      const pages=Array.from(element.querySelectorAll<HTMLElement>("[data-card-page]"));
      if(!pages.length)throw new Error("No invitation pages");
      const imageOptions={pixelRatio:3,cacheBust:true,backgroundColor:"#ffffff"};
      if(format==="PDF"){
        const {jsPDF}=await import("jspdf");
        const pdf=new jsPDF({orientation:"portrait",unit:"mm",format:"a4"});
        for(const [i,page] of pages.entries()){
          const bounds=page.getBoundingClientRect();if(!bounds.width||!bounds.height)throw new Error("Invalid page");
          const dataUrl=await toPng(page,imageOptions);
          if(i>0)pdf.addPage();
          const pw=pdf.internal.pageSize.getWidth(),ph=pdf.internal.pageSize.getHeight(),scale=Math.min((pw-24)/bounds.width,(ph-24)/bounds.height);
          pdf.addImage(dataUrl,"PNG",(pw-bounds.width*scale)/2,(ph-bounds.height*scale)/2,bounds.width*scale,bounds.height*scale);
        }
        pdf.save(fileNameFor(draft.names,format));
      }else{
        const dataUrl=format==="JPG"?await toJpeg(element,{...imageOptions,quality:0.96}):await toPng(element,imageOptions);
        const anchor=document.createElement("a");anchor.download=fileNameFor(draft.names,format);anchor.href=dataUrl;document.body.appendChild(anchor);anchor.click();anchor.remove();
      }

      trackFunnel("download_invitation");
      toast.success(`${format} invitation downloaded.`);
    } catch {
      toast.error("The download could not be prepared. Please try again.");
    } finally {
      exportLock.current = false;
      setExporting(null);
    }
  };

  const isSaved = Boolean(savedDraft) && JSON.stringify(savedDraft?.draft) === JSON.stringify(draft);
  const saveLabel = isSaved ? "Saved" : activeDraftId && savedDraft ? "Update saved draft" : "Save draft";

  const save = async (publish=false) => {
    if(saveLock.current)return;
    saveLock.current=true;setSaving(true);
    try{
      const state=useDraftStore.getState();
      const id=state.activeDraftId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(state.activeDraftId)?state.activeDraftId:crypto.randomUUID();
      useDraftStore.setState({activeDraftId:id});
      const saved=state.cloudSaved?.id===id?state.cloudSaved:null;
      const result=saved?await autosaveInvitation(id,state.draft,saved.updatedAt):await saveInvitation(id,state.draft);
      if(!result.item){toast.error(result.error||"Unable to save.");return;}
      useDraftStore.getState().setCloudSaved(result.item);
      if(publish){const published=await publishInvitation(id);if(!published.slug){toast.error(published.error||"Unable to publish.");return;}useDraftStore.getState().setCloudSaved({...result.item,status:"published",slug:published.slug});if(result.item.status!=="published"&&saved?.status!=="published")trackFunnel("publish_invitation");toast.success("Invitation published.");}
      else {trackFunnel("save_invitation");toast.success("Invitation saved to your account.");}
    }catch{toast.error("Unable to save. Your working draft is still available.");}
    finally{saveLock.current=false;setSaving(false);}
  };

  function closeAuth() {
    setAuthOpen(false);
    useDraftStore.setState({authIntent:null});
  }

  async function requestSave(publish=false) {
    if (requestLock.current || saveLock.current || !checkLimits()) return;
    requestLock.current=true;
    setCheckingAuth(true);
    try {
      const status=await customerProfileStatus();
      if (status === "complete") {
        setAuthOpen(false);
        // Authentication never publishes: the customer must confirm after verification/profile setup.
        if (publish && !await confirm({title:"Publish invitation?",description:"Anyone with the link can view the invitation details, including RSVP contact text.",confirmLabel:"Publish invitation"})) {
          useDraftStore.setState({authIntent:null});
          return;
        }
        useDraftStore.setState({authIntent:null});
        await save(publish);
      } else if (status === "error") {
        toast.error("Unable to check your account. Please try again.");
      } else {
        useDraftStore.setState({authIntent:publish ? "publish" : "save"});
        setInitialProfile(status === "incomplete");
        setAuthOpen(true);
      }
    } catch {
      toast.error("Unable to check your account. Your invitation stays here.");
    } finally {
      requestLock.current=false;
      setCheckingAuth(false);
    }
  }

  if (!ready) return <DraftLoading />;

  return (
    <div className="mt-section-sm grid min-w-0 grid-cols-1 gap-section-sm lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      {authOpen && <ActionDialog title={authIntent === "publish" ? "Sign in to publish" : "Save your invitation"}
        description={authIntent === "publish" ? "Verify your email to publish a link your guests can open." : "Sign in with your email to save. Your design stays here."}
        onClose={closeAuth}>
        <OtpForm initialProfile={initialProfile} onVerified={() => {
          setAuthOpen(false);
          window.dispatchEvent(new Event("createinvite-auth-changed"));
          void requestSave(useDraftStore.getState().authIntent === "publish");
        }} />
      </ActionDialog>}
      <div ref={previewRef} className="mx-auto w-full min-w-0 max-w-md">
        <InvitationBook draft={draft} />
      </div>
      <div className="flex min-w-0 flex-col gap-gutter-lg">
        <section aria-labelledby="download-heading" className="flex flex-col gap-gutter-sm">
          <h2 id="download-heading" className="font-headline text-headline-sm">
            Download your invitation
          </h2>
          <p className="font-body text-body-sm leading-relaxed text-light-on-surface-variant">
            Download a static copy for WhatsApp or printing. Changes you make later will not update previously downloaded files.
          </p>
          <div className="flex flex-wrap gap-gutter-sm">
            {DOWNLOADS.map((format) => (
              <button
                key={format}
                type="button"
                onClick={() => void download(format)}
                disabled={exporting !== null}
                aria-label={`Download invitation as ${format}`}
                className="inline-flex items-center gap-2 rounded-full border border-light-outline px-gutter-lg py-2.5 font-label text-label-md transition-colors hover:bg-light-surface-container-low disabled:cursor-wait disabled:opacity-60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {exporting === format ? "Preparing…" : format}
              </button>
            ))}
          </div>
        </section>
        <section aria-labelledby="share-heading" className="flex flex-col gap-gutter-sm">
          <h2 id="share-heading" className="font-headline text-headline-sm">
            Share
          </h2>
          <a
            href={whatsappUrl(message)!}
            onClick={event => {if (!checkLimits()) event.preventDefault(); else trackFunnel("share_whatsapp");}}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-gutter-lg py-3 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Share text on WhatsApp
          </a>
          <CopyTextButton text={message} className="inline-flex min-h-11 items-center justify-center rounded-full border border-light-outline px-gutter-lg py-3 font-label text-label-md" />
        </section>
        <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md flex flex-col gap-3"><h3 className="font-headline text-headline-sm">Public invitation link</h3><p className="font-body text-body-sm">Publish a snapshot so guests can open it without signing in. Changes remain private until you publish again.</p><button type="button" disabled={saving||checkingAuth} onClick={()=>void requestSave(true)} className="rounded-full bg-light-primary px-gutter-lg py-3 font-label text-label-lg text-light-on-primary disabled:opacity-60">{authIntent === "publish" ? "Continue publishing" : savedDraft?.status==="published"?"Publish latest changes":"Publish invitation"}</button>{savedDraft?.status==="published"&&savedDraft.slug&&<><PublicLinkActions slug={savedDraft.slug}/><button type="button" disabled={saving||checkingAuth} className="rounded-full border px-4 py-2" onClick={async()=>{if(!activeDraftId||saveLock.current||!await confirm({title:"Unpublish invitation?",description:"Guests will no longer be able to open the public link. Your saved design will remain available.",confirmLabel:"Unpublish",danger:true}))return;if(saveLock.current)return;saveLock.current=true;setSaving(true);try{const result=await unpublishInvitation(activeDraftId);if(result.success){const item=useDraftStore.getState().cloudSaved;if(item)useDraftStore.getState().setCloudSaved({...item,status:"draft",slug:undefined});toast.success("Invitation unpublished.");}else toast.error(result.error||"Unable to unpublish.");}catch{toast.error("Unable to unpublish.");}finally{saveLock.current=false;setSaving(false);}}}>Unpublish</button></>}</div>
        <div className="flex flex-col gap-gutter-sm rounded-xl border border-light-outline-variant bg-gold-tint p-gutter-lg">
          <p className="font-body text-body-md leading-relaxed">
            Save this invitation to your account and continue editing it on any device.
          </p>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => void requestSave()}
              disabled={isSaved || checkingAuth || saving}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-gutter-lg py-2.5 font-label text-label-md text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-default disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" /> {saving ? "Saving…" : checkingAuth ? "Checking…" : saveLabel}
            </button>
            <Link href="/dashboard" className="font-label text-label-md text-light-on-surface underline underline-offset-4">
              View drafts
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
