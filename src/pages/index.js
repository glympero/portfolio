import React from "react";
import { graphql } from "gatsby";
import Layout from "components/layout";
import Hero from "containers/hero/hero";
import Projects from "containers/projects/projects";
import CaseStudies from "containers/caseStudies/caseStudies";
import Education from "containers/education/education";
import WorkExperience from "containers/workExperience/workExperience";
import Contact from "containers/contact/contact";
import Work from "containers/work/work";
import HowIWork from "containers/howIWork/howIWork";

const IndexPage = () => {
  return (
    <>
      <Layout>
        <Hero />
        <Projects />
        <CaseStudies />
        <WorkExperience />
        <HowIWork />
        <Work />
        <Education />
        <Contact />
      </Layout>
    </>
  );
};

export default IndexPage;

export const query = graphql`
  query SiteTitleQuery {
    site {
      siteMetadata {
        title
      }
    }
  }
`;
