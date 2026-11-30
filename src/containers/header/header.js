import React, { useState } from "react";
import { css } from "@emotion/react";
import styled from "@emotion/styled";
import { CSSTransition } from "react-transition-group";
import { theme } from "styles";
import Logo from "components/logo/logo";
import Hamburger from "components/hamburger/hamburger";
import Backdrop from "components/backdrop/backdrop";
import { navLinks } from "./navLinks";
import { CV_PATH } from "../../data/cv.mjs";

const { fonts, colors, flexCenter, initialAnimationDuration, delay } = theme;

const HeaderTag = styled.header`
  width: 100%;
  height: 10rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: fixed;
  top: ${(props) => (props.show ? "0" : "0")};
  z-index: 1000;
  box-shadow: none;
  background: ${colors.maastrichtBlue};
  transition: top 350ms ease;

  @media screen and (max-width: 600px) {
    height: 7.5rem;
  }
`;

const nav = css`
  width: 100%;
  position: relative;
  display: flex;
  flex-flow: row nowrap;
  justify-content: space-between;
  align-items: center;
  flex-flow: row nowrap;

  & > div:nth-of-type(1) {
    margin-left: 5rem;
    @media screen and (max-width: 900px) {
      margin-left: 4rem;
    }

    @media screen and (max-width: 600px) {
      margin-left: 2.5rem;
    }
  }
`;

const ul = css`
  ${flexCenter}
  flex-flow: row nowrap;

  li {
    font-family: ${fonts.primary};
    font-size: 1.3rem;
    padding: 1rem 2rem;
    white-space: nowrap;

    @media screen and (max-width: 1280px) {
      padding: 1rem 1.2rem;
    }

    a {
      text-decoration: none;
      display: block;
      color: ${colors.greyBlue};
      padding: 0.5rem 0;
      border-bottom: 1.5px solid transparent;

      &:hover,
      &:focus,
      &:active {
        color: ${colors.brightYellow};
        border-bottom: 1.5px solid ${colors.brightYellow};
      }

      span {
        color: ${colors.brightYellow};
      }
    }
  }

  li:last-child {
    a {
      border: 1px solid ${colors.brightYellow};
      padding: 2rem;
      color: ${colors.brightYellow};
      border-radius: 3px;

      &:hover,
      &:active,
      &:focus {
        background-color: ${colors.brightYellowTransparent};
      }
    }
  }

  @media screen and (max-width: 1100px) {
    display: none;
  }
`;

const responsiveList = css`
  display: none;

  @media screen and (max-width: 1100px) {
    ${flexCenter}
    flex-flow: column nowrap;
    align-items: flex-start;
    justify-content: space-around;

    li {
      padding: 1rem 2rem;

      a {
        text-decoration: none;
        display: block;
        color: ${colors.maastrichtBlue};
        padding: 0.5rem 0;
        border-bottom: 1.5px solid transparent;
        font-family: ${fonts.primary};
        font-size: 1.6rem;
        text-transform: uppercase;

        &:hover,
        &:focus,
        &:active {
          color: ${colors.white};
          border-bottom: 1.5px solid ${colors.white};
        }

        span {
          color: ${colors.white};
        }
      }
    }

    /*
    * Resume Button
     */
    li:last-child {
      a {
        border: 1px solid ${colors.maastrichtBlue};
        padding: 2rem;
        color: ${colors.maastrichtBlue};
        border-radius: 3px;

        &:hover,
        &:active,
        &:focus {
          background-color: ${colors.maastrichtBlueTransparent};
        }
      }
    }
  }
`;

const Sidebar = styled.div`
  display: none;
  @media screen and (max-width: 1100px) {
    display: block;
    position: fixed;
    top: 0;
    right: 0;
    height: 100vh;
    width: 65vw;
    background: ${colors.greyBlue};
    display: flex;
    flex-flow: column nowrap;
    justify-content: center;
    align-items: center;
    /*
    ** BackDrop z-index is 1600: if the sidebar is open, the sidebar index should be higher than the backdrop.
     */
    z-index: 1650;
    transform: translateX(100%);
    transition: 150ms;

    &.slide-enter {
      transform: translateX(100%);
    }

    &.slide-enter-done {
      transform: translateX(0);
    }

    &.slide-exit {
      transform: translateX(0);
    }

    &.slide-exit-done {
      transform: translateX(100%);
    }
  }
`;

const Header = ({ show }) => {
  const [sideDrawerOpen, setSideDrawerOpen] = useState(false);

  const onHamburgerClick = () =>
    setSideDrawerOpen((previousValue) => !previousValue);

  const closeSideBar = () => setSideDrawerOpen(false);

  return (
    <HeaderTag show={show}>
      <nav css={nav}>
        <Logo data-aos="zoom-in" data-aos-duration="500" data-aos-delay="200" />
        <ul css={ul}>
          {navLinks.map(({ href, label }, index) => (
            <li
              key={href}
              data-aos="fade-down"
              data-aos-easing="ease-in-cubic"
              data-aos-delay={delay(900 + index * 150)}
              data-aos-duration={initialAnimationDuration}
            >
              <a href={href}>
                <span>{index + 1}.</span> {label}
              </a>
            </li>
          ))}
          <li
            data-aos="fade-left"
            data-aos-easing="ease-in-cubic"
            data-aos-delay={delay(1800)}
            data-aos-duration={initialAnimationDuration}
          >
            <a
              href={CV_PATH}
              // href="#"
              target="_blank"
              rel="nofollow noopener noreferrer"
            >
              CV
            </a>
          </li>
        </ul>
        <Hamburger
          open={sideDrawerOpen}
          show={show}
          onClick={onHamburgerClick}
        />
      </nav>
      <CSSTransition
        in={sideDrawerOpen}
        classNames="slide"
        timeout={{
          enter: 150,
          exit: 0,
        }}
        unmountOnExit
        mountOnEnter
      >
        <Sidebar>
          <ul css={responsiveList}>
            {navLinks.map(({ href, label }, index) => (
              <li key={href}>
                <a href={href} onClick={closeSideBar}>
                  <span>{index + 1}.</span> {label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={CV_PATH}
                target="_blank"
                rel="nofollow noopener noreferrer"
              >
                CV
              </a>
            </li>
          </ul>
        </Sidebar>
      </CSSTransition>
      {sideDrawerOpen && <Backdrop onClick={closeSideBar} />}
    </HeaderTag>
  );
};

export default Header;
