import SiteHeader from "@/components/site-header";
import DeviceDraftControls from "@/components/device-draft-controls";
export const metadata={title:"Resume invitation",robots:{index:false,follow:false}};
export default function Page(){return <><SiteHeader/><main className="mx-auto max-w-5xl px-gutter-md py-section-sm"><DeviceDraftControls mode="restore"/></main></>}
