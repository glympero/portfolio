import React from "react";
import styled from "@emotion/styled";
import { theme } from "styles/index";
import CaseStudyCard from "components/caseStudy/caseStudyCard";
import { caseStudiesBy } from "../../data/caseStudies.mjs";

const { colors, fonts } = theme;

const Section = styled.section`
  display: flex;
  position: relative;
  justify-content: center;
  flex-direction: column;
  padding: 0 5rem;
  margin-bottom: 7rem;

  @media screen and (max-width: 900px) {
    padding: 0 4rem;
  }

  @media screen and (max-width: 600px) {
    padding: 0 2.5rem;
  }

  @media screen and (max-width: 400px) {
    padding: 0 1rem;
  }
`;

const Title = styled.h3`
  font-family: ${fonts.primary};
  font-size: 5rem;
  font-weight: normal;
  letter-spacing: 0.8rem;
  margin: 0 0 1.5rem;
  text-align: center;

  @media screen and (max-width: 920px) {
    font-size: 4rem;
  }

  @media screen and (max-width: 600px) {
    font-size: 3.5rem;
  }
`;

const Intro = styled.p`
  max-width: 82rem;
  margin: 0 auto 4rem;
  color: ${colors.greyBlue};
  font-family: ${fonts.secondary};
  font-size: 1.7rem;
  line-height: 1.8;
  text-align: center;
`;

const Cards = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4rem;
  max-width: 110rem;
  width: 100%;
  margin: 0 auto;
`;

// A page section listing the case studies of one provenance
// ("Personal" or "Professional") as full case study cards.
const CaseStudySection = ({ id, title, intro, provenance }) => (
  <Section id={id} aria-labelledby={`${id}-title`}>
    <Title
      id={`${id}-title`}
      data-aos="fade-down"
      data-aos-duration="350"
      data-aos-delay="500"
    >
      {title}
    </Title>
    <Intro>{intro}</Intro>
    <Cards>
      {caseStudiesBy(provenance).map((caseStudy) => (
        <CaseStudyCard
          key={caseStudy.slug}
          caseStudy={caseStudy}
          data-aos="fade-up"
          data-aos-duration="500"
        />
      ))}
    </Cards>
  </Section>
);

export default CaseStudySection;
