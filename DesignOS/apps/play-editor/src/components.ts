import { Container } from "./components/Container";
import { Heading } from "./components/Heading";
import { Text } from "./components/Text";
import { Image } from "./components/Image";
import { Card } from "./components/Card";
import { Grid } from "./components/Grid";
import { FeatureItem } from "./components/FeatureItem";
import { Stack } from "./components/Stack";
import { Divider } from "./components/Divider";
import generatedComponents from "../dist/designos/react/components";

/**
 * Hero, Button and Section come from ComponentIR; bespoke blocks remain app-owned React modules
 * until their behavior is intentionally modeled in the neutral compiler source format.
 */
export const components = {
  ...generatedComponents,
  Container,
  Heading,
  Text,
  Image,
  Card,
  Grid,
  FeatureItem,
  Stack,
  Divider,
};
