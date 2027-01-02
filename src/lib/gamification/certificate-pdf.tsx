import React from "react";
import {
  Circle,
  Document,
  Ellipse,
  Page,
  StyleSheet,
  Svg,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";

export interface CertificatePdfData {
  campName: string;
  studentFullName: string;
  divisionName: string;
  campDateRangeLabel: string;
  attendedCount: number;
  totalSessions: number;
  earnedBadgeLabels?: string[];
  instructorNames: string[];
  issuedDateLabel: string;
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#060B1F",
    padding: 28,
    fontFamily: "Helvetica",
    color: "#F4F6FF",
  },
  outerFrame: {
    flex: 1,
    backgroundColor: "#0A1230",
    borderWidth: 2.5,
    borderColor: "#F5B935",
    borderRadius: 12,
    padding: 10,
  },
  innerFrame: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#38D6F5",
    borderRadius: 8,
    paddingVertical: 22,
    paddingHorizontal: 36,
    justifyContent: "space-between",
    alignItems: "center",
    position: "relative",
  },
  starBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  headerSection: {
    alignItems: "center",
  },
  brandTitle: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 3,
    color: "#F5B935",
    marginTop: 6,
  },
  brandSubtitle: {
    fontSize: 8.5,
    letterSpacing: 2.6,
    color: "#38D6F5",
    marginTop: 2,
  },
  divider: {
    width: 160,
    height: 1.5,
    backgroundColor: "#F5B935",
    marginVertical: 10,
  },
  certTitle: {
    fontSize: 28,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.5,
    color: "#F4F6FF",
  },
  presentedLabel: {
    fontSize: 11,
    color: "#A9B4D6",
    marginTop: 10,
    letterSpacing: 1.2,
  },
  studentName: {
    fontSize: 34,
    fontFamily: "Helvetica-Bold",
    color: "#FFCB5C",
    marginTop: 8,
    marginBottom: 8,
    textAlign: "center",
  },
  bodyText: {
    fontSize: 12,
    color: "#F4F6FF",
    textAlign: "center",
    lineHeight: 1.5,
    maxWidth: 540,
  },
  metaRow: {
    flexDirection: "row",
    gap: 16,
    marginTop: 10,
    justifyContent: "center",
  },
  metaChip: {
    backgroundColor: "#111B45",
    borderWidth: 1,
    borderColor: "#26357A",
    borderRadius: 99,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  metaChipText: {
    fontSize: 9.5,
    color: "#38D6F5",
    fontFamily: "Helvetica-Bold",
  },
  badgesSection: {
    alignItems: "center",
    marginTop: 12,
    width: "100%",
  },
  badgesLabel: {
    fontSize: 8.5,
    letterSpacing: 1.8,
    color: "#A9B4D6",
    marginBottom: 6,
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
    maxWidth: 620,
  },
  badgeChip: {
    backgroundColor: "#1A2660",
    borderWidth: 1,
    borderColor: "#F5B935",
    borderRadius: 99,
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  badgeChipText: {
    fontSize: 8.5,
    color: "#FFCB5C",
    fontFamily: "Helvetica-Bold",
  },
  signaturesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 16,
    paddingTop: 10,
    gap: 18,
  },
  signatureBlock: {
    flex: 1,
    alignItems: "center",
  },
  signatureLine: {
    width: "100%",
    height: 1,
    backgroundColor: "#26357A",
    marginBottom: 5,
  },
  signatureName: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#F4F6FF",
    textAlign: "center",
  },
  signatureRole: {
    fontSize: 7.5,
    color: "#A9B4D6",
    marginTop: 2,
    textAlign: "center",
  },
  footerNote: {
    fontSize: 8,
    color: "#6B7699",
    marginTop: 6,
  },
});

const STAR_COORDS = [
  { x: 40, y: 36, r: 1.4, o: 0.45 },
  { x: 112, y: 68, r: 1, o: 0.35 },
  { x: 640, y: 42, r: 1.6, o: 0.5 },
  { x: 590, y: 90, r: 1.1, o: 0.35 },
  { x: 74, y: 390, r: 1.3, o: 0.4 },
  { x: 655, y: 380, r: 1.5, o: 0.45 },
  { x: 185, y: 420, r: 1, o: 0.3 },
  { x: 510, y: 410, r: 1.2, o: 0.35 },
];

export function CertificateDocument(props: CertificatePdfData) {
  const instructors =
    props.instructorNames.length > 0
      ? props.instructorNames.slice(0, 4)
      : [
          "Life Sciences Instructor",
          "Chemistry Instructor",
          "Physics & Robotics Instructor",
          "Earth & Space Instructor",
        ];

  const badges = (props.earnedBadgeLabels ?? []).slice(0, 10);

  return (
    <Document
      title={`${props.campName} — Certificate of Completion`}
      author={props.campName}
      subject="Certificate of Completion"
    >
      <Page size="LETTER" orientation="landscape" style={styles.page}>
        <View style={styles.outerFrame}>
          <View style={styles.innerFrame}>
            {/* Faint decorative star pattern */}
            <Svg viewBox="0 0 700 460" style={styles.starBackdrop}>
              {STAR_COORDS.map((star, idx) => (
                <Circle
                  key={idx}
                  cx={star.x}
                  cy={star.y}
                  r={star.r}
                  fill="#F4F6FF"
                  opacity={star.o}
                />
              ))}
            </Svg>

            {/* Header + Atom Emblem */}
            <View style={styles.headerSection}>
              <Svg width={44} height={44} viewBox="0 0 48 48">
                <Ellipse
                  cx="24"
                  cy="24"
                  rx="19"
                  ry="7.5"
                  stroke="#F5B935"
                  strokeWidth="2"
                  fill="none"
                />
                <Ellipse
                  cx="24"
                  cy="24"
                  rx="19"
                  ry="7.5"
                  stroke="#F5B935"
                  strokeWidth="2"
                  fill="none"
                  transform="rotate(60 24 24)"
                />
                <Ellipse
                  cx="24"
                  cy="24"
                  rx="19"
                  ry="7.5"
                  stroke="#F5B935"
                  strokeWidth="2"
                  fill="none"
                  transform="rotate(120 24 24)"
                />
                <Circle cx="43" cy="24" r="2.4" fill="#38D6F5" />
                <Circle cx="14.5" cy="7.5" r="2.4" fill="#38D6F5" />
                <Circle cx="14.5" cy="40.5" r="2.4" fill="#38D6F5" />
                <Circle cx="24" cy="24" r="5" fill="#F5B935" />
                <Circle cx="24" cy="24" r="2.4" fill="#F4F6FF" />
              </Svg>
              <Text style={styles.brandTitle}>INGENIUM</Text>
              <Text style={styles.brandSubtitle}>SCIENCE ACADEMY</Text>
              <View style={styles.divider} />
              <Text style={styles.certTitle}>CERTIFICATE OF COMPLETION</Text>
            </View>

            {/* Student Name & Recognition */}
            <View style={{ alignItems: "center" }}>
              <Text style={styles.presentedLabel}>PROUDLY PRESENTED TO</Text>
              <Text style={styles.studentName}>{props.studentFullName}</Text>
              <Text style={styles.bodyText}>
                For curiosity, active participation, and completing the virtual
                summer program at {props.campName} ({props.campDateRangeLabel}).
              </Text>

              <View style={styles.metaRow}>
                <View style={styles.metaChip}>
                  <Text style={styles.metaChipText}>
                    Division: {props.divisionName}
                  </Text>
                </View>
                <View style={styles.metaChip}>
                  <Text style={styles.metaChipText}>
                    Sessions Attended: {props.attendedCount} /{" "}
                    {props.totalSessions}
                  </Text>
                </View>
              </View>

              {badges.length > 0 && (
                <View style={styles.badgesSection}>
                  <Text style={styles.badgesLabel}>
                    SCIENCE TOPICS ATTENDED ({badges.length})
                  </Text>
                  <View style={styles.badgesRow}>
                    {badges.map((badgeLabel) => (
                      <View key={badgeLabel} style={styles.badgeChip}>
                        <Text style={styles.badgeChipText}>{badgeLabel}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>

            {/* 4 Instructor Signature Lines */}
            <View style={{ width: "100%", alignItems: "center" }}>
              <View style={styles.signaturesRow}>
                {instructors.map((instructor) => (
                  <View key={instructor} style={styles.signatureBlock}>
                    <View style={styles.signatureLine} />
                    <Text style={styles.signatureName}>
                      {instructor.replace(/\s*\(Placeholder\)$/i, "")}
                    </Text>
                    <Text style={styles.signatureRole}>
                      Ingenium Instructor
                    </Text>
                  </View>
                ))}
              </View>
              <Text style={styles.footerNote}>
                Issued {props.issuedDateLabel} · {props.campName}
              </Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}

/**
 * Renders the Certificate of Completion to a Node.js PDF `Buffer` starting
 * with `%PDF-` magic bytes. Server-only.
 */
export async function renderCertificatePdfBuffer(
  data: CertificatePdfData
): Promise<Buffer> {
  return renderToBuffer(<CertificateDocument {...data} />);
}
