import { useEffect, useState } from "react";
import Hero from "./Hero.jsx";
import PortalContrast from "./PortalContrast.jsx";
import CoreCapabilities from "./CoreCapabilities.jsx";
import PropertyDossier from "./PropertyDossier.jsx";
import WorkflowSolutions from "./WorkflowSolutions.jsx";
import MunicipalCoverage from "./MunicipalCoverage.jsx";
import Faq from "./Faq.jsx";
import Footer from "./Footer.jsx";
import SignIn from "../auth/SignIn.jsx";

export default function LandingPage() {
  const [isSignInOpen, setIsSignInOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isSignInOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isSignInOpen]);

  const openSignIn = () => setIsSignInOpen(true);
  const closeSignIn = () => setIsSignInOpen(false);

  return (
    <>
      <main>
        <Hero onSignInClick={openSignIn} />
        <PortalContrast />
        <CoreCapabilities />
        <PropertyDossier />
        <WorkflowSolutions />
        <MunicipalCoverage />
        <Faq />
      </main>
      <Footer />

      {isSignInOpen ? <SignIn onClose={closeSignIn} /> : null}
    </>
  );
}

