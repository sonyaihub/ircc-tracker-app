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
  Section,
} from "@react-email/components";
import * as React from "react";

// Convex actions read this from the Convex deployment env
// (`bunx convex env set SITE_URL https://example.com`).
const BASE_URL =
  process.env.SITE_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://example.com";

interface ChangeNotificationEmailProps {
  email: string;
  categoryLabel: string;
  oldProcessingTime: string;
  newProcessingTime: string;
  processingDirection: "faster" | "slower" | "unchanged";
  peopleAheadText?: string;
  dateEnrolled: string;
}

export function ChangeNotificationEmail({
  email,
  categoryLabel,
  oldProcessingTime,
  newProcessingTime,
  processingDirection,
  peopleAheadText,
  dateEnrolled,
}: ChangeNotificationEmailProps) {
  const directionLabel =
    processingDirection === "faster"
      ? "got faster"
      : processingDirection === "slower"
        ? "got slower"
        : "changed";

  const unsubscribeUrl = `${BASE_URL}/unsubscribe?email=${encodeURIComponent(email)}`;

  return (
    <Html>
      <Head />
      <Preview>
        {categoryLabel} processing time {directionLabel}
      </Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading as="h1" style={heading}>
            {categoryLabel} Update
          </Heading>
          <Text style={text}>
            IRCC has updated processing times for{" "}
            <strong>{categoryLabel}</strong>.
          </Text>

          <Section style={changeBox}>
            <Text style={changeLabel}>Processing Time</Text>
            <Text style={changeValue}>
              {oldProcessingTime} &rarr; {newProcessingTime}
            </Text>
            <Text
              style={{
                ...changeBadge,
                color:
                  processingDirection === "faster"
                    ? "#16a34a"
                    : processingDirection === "slower"
                      ? "#dc2626"
                      : "#737373",
              }}
            >
              {processingDirection === "faster" && "Faster"}
              {processingDirection === "slower" && "Slower"}
              {processingDirection === "unchanged" && "Updated"}
            </Text>
          </Section>

          {peopleAheadText && (
            <>
              <Hr style={hr} />
              <Text style={text}>
                For your enrollment month ({dateEnrolled}):{" "}
                <strong>{peopleAheadText}</strong>
              </Text>
            </>
          )}

          <Hr style={hr} />
          <Button style={button} href={BASE_URL}>
            View Full Details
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

const changeBox: React.CSSProperties = {
  backgroundColor: "#f8fafc",
  borderRadius: "8px",
  padding: "16px 20px",
  margin: "16px 0",
  border: "1px solid #e2e8f0",
};

const changeLabel: React.CSSProperties = {
  fontSize: "13px",
  color: "#64748b",
  margin: "0 0 4px",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};

const changeValue: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: "bold",
  color: "#1a1a1a",
  margin: "0 0 8px",
};

const changeBadge: React.CSSProperties = {
  fontSize: "14px",
  fontWeight: "600",
  margin: "0",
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
