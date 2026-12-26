import { isAutomaticTransmission } from "@/lib/car-display";
import { getPublicContent } from "@/lib/content";
import Header from "./components/Header";
import Hero from "./components/Hero";
import JanuaryPromotion from "./components/JanuaryPromotion";
import KretaIntro from "./components/KretaIntro";
import StudentBenefits from "./components/StudentBenefits";
import StudentPortalShowcase from "./components/StudentPortalShowcase";
import Instructors from "./components/Instructors";
import Cars from "./components/Cars";
import Courses from "./components/Courses";
import CourseCalculator from "./components/CourseCalculator";
import LearnerPaths from "./components/LearnerPaths";
import LearnerFaq from "./components/LearnerFaq";
import Testimonials from "./components/Testimonials";
import Footer from "./components/Footer";
export const dynamic="force-dynamic";
export default async function Home(){
  const content=await getPublicContent();
  return <><Header/><main><Hero hero={content.hero} courses={content.courses}/><JanuaryPromotion state={content.promotionState}/><KretaIntro home/><Courses courses={content.courses} cars={content.cars} promotionState={content.promotionState}/><StudentBenefits/><StudentPortalShowcase/><Instructors instructors={content.instructors}/><Cars cars={content.cars}/><LearnerPaths/><Testimonials testimonials={content.testimonials}/><LearnerFaq automaticAvailable={content.cars.some(c=>isAutomaticTransmission(c.transmission))}/><div className="bg-[#15203a] px-6 pb-12"><div className="mx-auto max-w-7xl"><CourseCalculator courses={content.courses}/></div></div></main><Footer settings={content.settings}/></>;
}
