import React from "react";
import styled from "@emotion/styled";
import { theme } from "styles/index";
import { splitEmphasis } from "./emphasis.mjs";

const { colors, fonts } = theme;

// Larger card than the AI Experience cards; final size is an open review
// item (spec §8). Content comes entirely from src/data/caseStudies.mjs.
const Card = styled.article`
  padding: 4rem;
  border: 1px solid rgba(0, 246, 237, 0.25);
  background: linear-gradient(
    180deg,
    rgba(17, 34, 64, 0.92) 0%,
    rgba(10, 25, 47, 0.98) 100%
  );
  box-shadow: 0 20px 45px rgba(2, 12, 27, 0.22);

  @media screen and (max-width: 600px) {
    padding: 2.5rem 2rem;
  }
`;

const CardHeader = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 1rem;
`;

const CardTitle = styled.h4`
  margin: 0;
  color: ${colors.white};
  font-family: ${fonts.primary};
  font-size: 2.6rem;
  letter-spacing: 0.2rem;
  overflow-wrap: anywhere;

  @media screen and (max-width: 600px) {
    font-size: 2.2rem;
  }
`;

const Chip = styled.span`
  padding: 0.4rem 1.2rem;
  border: 1px solid ${colors.brightYellow};
  border-radius: 999px;
  color: ${colors.brightYellow};
  font-family: ${fonts.primary};
  font-size: 1.2rem;
  letter-spacing: 0.15rem;
  text-transform: uppercase;
`;

const Tagline = styled.p`
  margin: 0 0 3rem;
  color: ${colors.greyBlue};
  font-family: ${fonts.secondary};
  font-size: 1.4rem;
  letter-spacing: 0.1rem;
`;

const Parts = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 3rem 4rem;

  @media screen and (max-width: 920px) {
    grid-template-columns: 1fr;
  }
`;

const Part = styled.div`
  grid-column: ${({ wide }) => (wide ? "1 / -1" : "auto")};
`;

const PartLabel = styled.h5`
  margin: 0 0 1.2rem;
  color: ${colors.brightYellow};
  font-family: ${fonts.primary};
  font-size: 1.4rem;
  font-weight: normal;
  letter-spacing: 0.2rem;
  text-transform: uppercase;
`;

const Text = styled.p`
  margin: 0;
  color: ${colors.greyBlue};
  font-family: ${fonts.secondary};
  font-size: 1.6rem;
  line-height: 1.8;
`;

const List = styled.ul`
  margin: 0;
  padding-left: 1.8rem;
  color: ${colors.greyBlue};
`;

const ListItem = styled.li`
  margin-bottom: 1.2rem;
  font-family: ${fonts.secondary};
  font-size: 1.5rem;
  line-height: 1.8;

  &:last-of-type {
    margin-bottom: 0;
  }
`;

const Emphasis = styled.span`
  color: ${colors.white};
`;

const LinkList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
`;

const ExternalLink = styled.a`
  display: inline-block;
  padding: 1.2rem 2.4rem;
  border: 1px solid ${colors.brightYellow};
  border-radius: 3px;
  color: ${colors.brightYellow};
  font-family: ${fonts.primary};
  font-size: 1.4rem;
  line-height: 1;
  text-decoration: none;
  transition: background-color 0.25s cubic-bezier(0.645, 0.045, 0.355, 1);

  &:hover,
  &:focus-visible {
    background-color: ${colors.brightYellowTransparent};
  }

  &:focus-visible {
    outline: 2px solid ${colors.white};
    outline-offset: 3px;
  }
`;

const Rich = ({ text }) =>
  splitEmphasis(text).map((segment, i) =>
    segment.emphasis ? (
      <Emphasis key={i}>{segment.text}</Emphasis>
    ) : (
      <React.Fragment key={i}>{segment.text}</React.Fragment>
    )
  );

const BulletPart = ({ label, items, labelId }) => (
  <Part role="group" aria-labelledby={labelId}>
    <PartLabel id={labelId}>{label}</PartLabel>
    <List>
      {items.map((item) => (
        <ListItem key={item}>
          <Rich text={item} />
        </ListItem>
      ))}
    </List>
  </Part>
);

const CaseStudyCard = ({ caseStudy, ...rest }) => {
  const { slug, provenance, title, tagline, problem, built, proof, links } =
    caseStudy;
  const id = (part) => `case-study-${slug}-${part}`;

  return (
    <Card aria-labelledby={id("title")} {...rest}>
      <CardHeader>
        <CardTitle id={id("title")}>{title}</CardTitle>
        <Chip>{provenance}</Chip>
      </CardHeader>
      {tagline && <Tagline>{tagline}</Tagline>}
      <Parts>
        <Part wide role="group" aria-labelledby={id("problem")}>
          <PartLabel id={id("problem")}>Problem</PartLabel>
          <Text>
            <Rich text={problem} />
          </Text>
        </Part>
        <BulletPart label="What I built" items={built} labelId={id("built")} />
        <BulletPart
          label="How I know it works"
          items={proof}
          labelId={id("proof")}
        />
        {links.length > 0 && (
          <Part wide role="group" aria-labelledby={id("links")}>
            <PartLabel id={id("links")}>Links</PartLabel>
            <LinkList>
              {links.map(({ label, url, ariaLabel }) => (
                <li key={url}>
                  <ExternalLink
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={ariaLabel}
                  >
                    {label}
                  </ExternalLink>
                </li>
              ))}
            </LinkList>
          </Part>
        )}
      </Parts>
    </Card>
  );
};

export default CaseStudyCard;
