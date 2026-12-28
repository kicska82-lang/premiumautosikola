import { localBusiness, siteUrl, homeTitle, homeDescription } from "@/lib/seo";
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
export const metadata={title:{absolute:homeTitle},description:homeDescription,alternates:{canonical:siteUrl},openGraph:{title:homeTitle,description:homeDescription,url:siteUrl,locale:"hu_HU",type:"website" as const,images:[siteUrl+"/images/logoo.png"]}};
export default async function Home(){
  const content=await getPublicContent();
  const {copy,promotion,kretaImage,kretaPhone}=content.homepage;
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(localBusiness).replace(/</g,"\\u003c")}}/><Header/><main><Hero hero={content.hero} courses={content.courses} copy={copy}/><JanuaryPromotion state={content.promotionState} promotion={promotion} example={content.promotionExample}/><KretaIntro home copy={copy} image={kretaImage} phone={kretaPhone}/><Courses courses={content.courses} cars={content.cars} promotionState={content.promotionState} promotion={promotion} copy={copy}/><StudentBenefits copy={copy}/><StudentPortalShowcase copy={copy}/><Instructors instructors={content.instructors} copy={copy}/><Cars cars={content.cars} copy={copy}/><LearnerPaths copy={copy}/><Testimonials testimonials={content.testimonials} copy={copy}/><LearnerFaq automaticAvailable={content.cars.some(c=>isAutomaticTransmission(c.transmission))} copy={copy}/><div className="bg-[#15203a] px-6 pb-12"><div className="mx-auto max-w-7xl"><CourseCalculator courses={content.courses} copy={copy}/></div></div></main><Footer settings={content.settings}/></>;
}
