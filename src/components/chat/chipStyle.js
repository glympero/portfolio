import theme from "styles/theme";

// The pill used to name a knowledge section in the chat window
// (answer sources and the "How this works" panel).
// Border: the accent colour at ~35% opacity (hex alpha 0x59).
const chipStyle = {
  padding: "0 6px",
  borderRadius: 999,
  border: `1px solid ${theme.colors.brightYellow}59`,
  color: theme.colors.white,
};

export default chipStyle;
