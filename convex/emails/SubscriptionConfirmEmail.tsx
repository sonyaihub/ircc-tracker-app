import {
  Html,
  Head,
  Body,
  Container,
  Heading,
  Text,
  Button,
  Hr,
  Link,
  Preview,
} from "@react-email/components";
import * as React from "react";

// Convex actions read this from the Convex deployment env
// (`bunx convex env set SITE_URL https://example.com`).
const BASE_URL =
  process.env.SITE_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://example.com";

interface SubscriptionConfirmEmailProps {
  email: string;
  categoryLabel: string;
}

export function SubscriptionConfirmEmail({
  email,
  categoryLabel,
}: SubscriptionConfirmEmailProps) {
  const unsubscribeUrl = `${BASE_URL}/unsubscribe?email=${encodeURIComponent(email)}`;

  return (
    <Html>
      <Head />
      <Preview>Subscribed to {categoryLabel} updates</Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading as="h1" style={heading}>
            You&apos;re subscribed!
          </Heading>
          <Text style={text}>
            You&apos;ll receive an email whenever IRCC updates processing times
            for <strong>{categoryLabel}</strong>.
          </Text>
          <Hr style={hr} />
          <Text style={text}>
            We check for updates every 6 hours. When something changes,
            we&apos;ll send you the new processing time along with personalized
            data for your enrollment date.
          </Text>
          <Button style={button} href={BASE_URL}>
            View Current Processing Times
          </Button>
          <Hr style={hr} />
          <Text style={footer}>
            IRCC Tracker — Canadian Immigration Processing Times
          </Text>
          <Text style={footer}>
            <Link href={unsubscribeUrl} style={unsubscribeLink}>
              Unsubscribe from all notifications
            </Link>
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const body: React.CSSProperties = {
  backgroundColor: "#f6f9fc",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
};

const container: React.CSSProperties = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "40px 20px",
  maxWidth: "560px",
  borderRadius: "8px",
};

const heading: React.CSSProperties = {
  fontSize: "24px",
  fontWeight: "bold",
  color: "#1a1a1a",
  margin: "0 0 16px",
};

const text: React.CSSProperties = {
  fontSize: "16px",
  lineHeight: "26px",
  color: "#444444",
  margin: "0 0 16px",
};

const hr: React.CSSProperties = {
  borderColor: "#e6ebf1",
  margin: "20px 0",
};

const button: React.CSSProperties = {
  backgroundColor: "#171717",
  borderRadius: "6px",
  color: "#ffffff",
  fontSize: "16px",
  fontWeight: "bold",
  textDecoration: "none",
  textAlign: "center",
  display: "inline-block",
  padding: "12px 24px",
};

const footer: React.CSSProperties = {
  fontSize: "13px",
  color: "#8898aa",
  marginTop: "24px",
};

const unsubscribeLink: React.CSSProperties = {
  color: "#8898aa",
  textDecoration: "underline",
};
