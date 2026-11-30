import React from "react";
import styled from "@emotion/styled";
import { theme } from "styles";
import LinkButton from "components/link-button/link-button";
import { CV_PATH } from "../../data/cv.mjs";
import { openChat } from "components/chat/ChatLauncher";

const { colors, fonts, initialAnimationDuration, delay } = theme;

const Section = styled.section`
  min-height: 100vh;
  font-size: 3.5rem;
  display: flex;
  flex-flow: column nowrap;
  justify-content: center;
  align-items: flex-start;
  padding: 10rem 5rem 0;
  box-sizing: border-box;

  @media screen and (max-width: 900px) {
    padding: 10rem 4rem 0;
  }

  @media screen and (max-width: 600px) {
    padding: 7.5rem 2.5rem 0;
  }
`;

const Box = styled.div`
  display: flex;
  flex-flow: column nowrap;
  justify-content: center;
  align-items: flex-start;
`;

const Heading = styled.h1`
  font-size: 6rem;
  line-height: 1.2;
  margin-bottom: 1rem;

  @media screen and (max-width: 900px) {
    font-size: 5rem;
  }

  @media screen and (max-width: 600px) {
    font-size: 3.5rem;
  }

  @media screen and (max-width: 400px) {
    font-size: 3rem;
  }
`;

const Intro = styled.span`
  display: block;
  margin-bottom: 1rem;
  font-family: ${fonts.primary};
  font-size: 2rem;
  line-height: 1.1;
  letter-spacing: 5px;
  color: ${colors.brightYellow};

  @media screen and (max-width: 900px) {
    font-size: 1.8rem;
  }

  @media screen and (max-width: 600px) {
    font-size: 1.5rem;
  }

  @media screen and (max-width: 400px) {
    font-size: 1.4rem;
  }
`;

const SubTitle = styled.h2`
  font-size: 5rem;
  color: ${colors.greyBlue};
  line-height: 1.1;

  @media screen and (max-width: 900px) {
    font-size: 4rem;
  }

  @media screen and (max-width: 600px) {
    font-size: 2.5rem;
  }

  @media screen and (max-width: 400px) {
    font-size: 1.7rem;
  }
`;

const Text = styled.p`
  margin-top: 4rem;
  font-size: 1.6rem;
  color: ${colors.greyBlue};

  @media screen and (max-width: 900px) {
    font-size: 1.4rem;
  }

  @media screen and (max-width: 600px) {
    margin-top: 2rem;
  }
`;

const Actions = styled.div`
  display: flex;
  flex-flow: row wrap;
  column-gap: 2rem;

  @media screen and (max-width: 600px) {
    column-gap: 1.5rem;
    /* LinkButton carries a 5rem top margin; tighten it on small screens,
       where the buttons wrap onto separate rows. */
    & > * {
      margin-top: 2.5rem;
    }
  }
`;

const Hero = () => {
  return (
    <Section id="hero">
      <Box>
        <Heading
          data-aos="fade-right"
          data-aos-easing="ease-in-cubic"
          data-aos-delay={delay()}
          data-aos-duration={initialAnimationDuration}
        >
          <Intro>Hi, I am </Intro>
          Georgios Lymperopoulos.
        </Heading>
        <SubTitle
          data-aos="fade-right"
          data-aos-easing="ease-in-cubic"
          data-aos-delay={delay()}
          data-aos-duration={initialAnimationDuration}
        >
          Lead Engineer · Full-stack & Applied AI
        </SubTitle>
        <Text
          data-aos="fade-right"
          data-aos-easing="ease-in-cubic"
          data-aos-delay={delay()}
          data-aos-duration={initialAnimationDuration}
        >
          I build whole systems end to end with React/TypeScript, Java/Spring
          Boot, Python and GCP, and the AI tooling around them. I lead a team
          at Netcompany in Athens, I care about architecture that stays
          coherent as it grows, and I would rather show working code, tests
          and evals than describe them.
        </Text>
        <Actions>
          <LinkButton
            href="#projects"
            data-aos="fade-up"
            data-aos-easing="ease-in-cubic"
            data-aos-delay={delay(200)}
            data-aos-duration={initialAnimationDuration}
          >
            View projects
          </LinkButton>
          <LinkButton
            href={CV_PATH}
            target="_blank"
            rel="nofollow noopener noreferrer"
            data-aos="fade-up"
            data-aos-easing="ease-in-cubic"
            data-aos-delay={delay(200)}
            data-aos-duration={initialAnimationDuration}
          >
            Download CV
          </LinkButton>
          <LinkButton
            as="button"
            type="button"
            onClick={openChat}
            data-aos="fade-up"
            data-aos-easing="ease-in-cubic"
            data-aos-delay={delay(200)}
            data-aos-duration={initialAnimationDuration}
          >
            Chat with me
          </LinkButton>
        </Actions>
      </Box>
    </Section>
  );
};

export default Hero;
