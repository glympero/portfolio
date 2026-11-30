import React from "react";
import styled from "@emotion/styled";
import { theme } from "styles/index";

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
  margin-bottom: 3rem;
  text-align: center;

  @media screen and (max-width: 920px) {
    margin-bottom: 2rem;
    font-size: 4rem;
  }

  @media screen and (max-width: 600px) {
    font-size: 3.5rem;
  }
`;

const List = styled.ul`
  max-width: 82rem;
  margin: 0 auto 2.5rem;
  padding-left: 2rem;
  color: ${colors.greyBlue};
  font-family: ${fonts.secondary};
  font-size: 1.7rem;
  line-height: 1.8;

  li + li {
    margin-top: 1rem;
  }
`;

const Closing = styled.p`
  max-width: 82rem;
  margin: 3rem auto 0;
  color: ${colors.white};
  font-family: ${fonts.secondary};
  font-size: 1.7rem;
  line-height: 1.8;
  text-align: center;

  strong {
    color: ${colors.brightYellow};
    font-weight: normal;
  }
`;

const HowIWork = () => (
  <Section id="how-i-work" aria-labelledby="how-i-work-title">
    <Title
      id="how-i-work-title"
      data-aos="fade-down"
      data-aos-duration="350"
      data-aos-delay="500"
    >
      How I work with AI
    </Title>
    <List data-aos="fade-up" data-aos-duration="350">
      <li>
        A knowledge base in Obsidian, connected to Claude, holds my
        requirements, tickets and decisions, and is the source of truth when I
        review code.
      </li>
      <li>
        MCP integrations give the agents the context they need: designs,
        tickets, the browser and the codebase.
      </li>
      <li>
        Custom skills and agents run my personal workflow: grill the
        requirements, write a spec, split it into small tickets for subagents,
        review against the spec, then a short retro.
      </li>
    </List>
    <Closing data-aos="fade-up" data-aos-duration="350">
      All of this is in daily use. This workflow became the baseline for my
      department's <strong>Software Factory</strong>.
    </Closing>
  </Section>
);

export default HowIWork;
