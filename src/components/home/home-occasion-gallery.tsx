import MotionCollection from "@/components/motion/collection";
import EventGrid from "./event-grid";

export default function HomeOccasionGallery(){
  return <>
    <section id="templates" className="scroll-mt-24 bg-light-surface px-gutter-md py-12 lg:py-16">
      <h2 className="text-center font-display text-display-md-mobile lg:text-display-md">Wedding video invitations</h2>
      <p className="mb-7 mt-3 text-center text-light-on-surface-variant">Choose a 35-second design to personalize and download for free.</p>
      <MotionCollection/>
    </section>
    <EventGrid/>
  </>;
}
