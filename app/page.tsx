import HomeAbout from "@/pageComponents/home/about";
import HomeBanner from "@/pageComponents/home/banner";
import HomeContact from "@/pageComponents/home/contact";
import HomeMyMethodology from "@/pageComponents/home/methodology";
import HomeSkills from "@/pageComponents/home/skills";
import HomeWorks from "@/pageComponents/home/works";
import ParticlesBackground from "@/components/ParticlesBackground";
import CustomCursor from "@/components/CustomCursor";

export default function Home() {
  return (
    <>
      <ParticlesBackground />
      <CustomCursor />

      <div className="home">
        <HomeBanner />
        <HomeAbout />
        <HomeWorks />
        <HomeMyMethodology />
        <HomeSkills />
        <HomeContact />
      </div>
    </>
  );
}
