import { isAutomaticTransmission } from "@/lib/car-display";
import { getPublicContent } from "@/lib/content";
import Header from "./components/Header";
import Hero from "./components/Hero";
import StudentBenefits from "./components/StudentBenefits";
import StudentPortalShowcase from "./components/StudentPortalShowcase";
import Instructors from "./components/Instructors";
import Cars from "./components/Cars";
import Courses from "./components/Courses";
import LearnerPaths from "./components/LearnerPaths";
import LearnerFaq from "./components/LearnerFaq";
import Testimonials from "./components/Testimonials";
import Footer from "./components/Footer";
export default async function Home(){
  const content=await getPublicContent();
  return <><Header/><main><Hero hero={content.hero} courses={content.courses}/><Courses courses={content.courses} cars={content.cars}/><StudentBenefits/><StudentPortalShowcase/><Instructors instructors={content.instructors}/><Cars cars={content.cars}/><LearnerPaths/><Testimonials testimonials={content.testimonials}/><LearnerFaq automaticAvailable={content.cars.some(c=>isAutomaticTransmission(c.transmission))}/></main><Footer settings={content.settings}/></>;
}
