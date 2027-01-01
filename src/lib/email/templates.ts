export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderEmailShell(params: {
  campName: string;
  preheader: string;
  heading: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}): string {
  const safeCampName = escapeHtml(params.campName);
  const safePreheader = escapeHtml(params.preheader);
  const safeHeading = escapeHtml(params.heading);
  const safeFooterNote = escapeHtml(
    params.footerNote ??
      "You are receiving this email regarding Ingenium Science Academy."
  );

  const ctaBlock =
    params.ctaLabel && params.ctaUrl
      ? `
        <tr>
          <td style="padding: 8px 32px 24px 32px;">
            <a
              href="${escapeHtml(params.ctaUrl)}"
              style="display:inline-block;background-color:#F5B935;color:#060B1F;font-family:Inter,Arial,sans-serif;font-size:15px;font-weight:700;text-decoration:none;padding:14px 26px;border-radius:10px;"
            >
              ${escapeHtml(params.ctaLabel)}
            </a>
          </td>
        </tr>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${safeHeading}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F1F5F9;font-family:Inter,Arial,Helvetica,sans-serif;color:#0A1230;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${safePreheader}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F1F5F9;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">
            <!-- Deep navy header (DESIGN.md §11) -->
            <tr>
              <td style="background-color:#0A1230;padding:26px 32px;text-align:left;border-bottom:3px solid #F5B935;">
                <div style="font-family:Arial,Helvetica,sans-serif;font-size:20px;font-weight:700;letter-spacing:2px;color:#F5B935;">
                  INGENIUM
                </div>
                <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:600;letter-spacing:2.4px;color:#38D6F5;margin-top:3px;">
                  SCIENCE ACADEMY
                </div>
              </td>
            </tr>
            <!-- White readable body -->
            <tr>
              <td style="padding:32px 32px 12px 32px;">
                <h1 style="margin:0 0 16px 0;font-family:Arial,Helvetica,sans-serif;font-size:24px;line-height:1.25;color:#0A1230;">
                  ${safeHeading}
                </h1>
                <div style="font-size:15px;line-height:1.65;color:#1E293B;">
                  ${params.bodyHtml}
                </div>
              </td>
            </tr>
            ${ctaBlock}
            <!-- Simple footer -->
            <tr>
              <td style="background-color:#F8FAFC;padding:20px 32px;border-top:1px solid #E2E8F0;font-size:12px;line-height:1.5;color:#64748B;">
                <strong style="color:#0A1230;">${safeCampName}</strong><br />
                ${safeFooterNote}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderRegistrationReceivedEmail(params: {
  parentFirstName: string;
  studentFirstNames: string[];
  campName: string;
  campDateRange: string;
  siteUrl: string;
}): RenderedEmail {
  const namesList =
    params.studentFirstNames.length > 0
      ? params.studentFirstNames.join(", ")
      : "your young scientist";
  const subject = `Registration received — ${params.campName}`;

  const html = renderEmailShell({
    campName: params.campName,
    preheader: `We received your registration for ${namesList}.`,
    heading: "Mission application received!",
    bodyHtml: `
      <p style="margin:0 0 14px 0;">Hi ${escapeHtml(params.parentFirstName)},</p>
      <p style="margin:0 0 14px 0;">
        Thank you for registering <strong>${escapeHtml(namesList)}</strong> for
        <strong>${escapeHtml(params.campName)}</strong> (${escapeHtml(params.campDateRange)}).
      </p>
      <p style="margin:0 0 14px 0;">
        Our student-led team reviews every registration personally to keep camp safe and organized.
        You will receive another email as soon as your spot is approved—along with simple steps to log in.
      </p>
      <p style="margin:0;">No lab supplies or kits are needed—just curiosity and a computer or tablet!</p>
    `,
    ctaLabel: "Explore the Curriculum",
    ctaUrl: `${params.siteUrl.replace(/\/+$/, "")}/curriculum`,
  });

  const text = [
    `Hi ${params.parentFirstName},`,
    "",
    `Thank you for registering ${namesList} for ${params.campName} (${params.campDateRange}).`,
    "Our team reviews every registration personally and will email you as soon as your spot is approved.",
    "No lab supplies or kits are needed—just curiosity!",
    "",
    `Explore the curriculum: ${params.siteUrl.replace(/\/+$/, "")}/curriculum`,
  ].join("\n");

  return { subject, html, text };
}

export function renderRegistrationApprovedEmail(params: {
  parentFirstName: string;
  studentFirstName: string;
  divisionName: string;
  classroomCode?: string | null;
  loginUrl: string;
  campName: string;
  campDateRange: string;
}): RenderedEmail {
  const subject = `You're approved! Welcome to ${params.campName}`;
  const codeBlock = params.classroomCode
    ? `<p style="margin:0 0 14px 0;padding:12px 16px;background-color:#F8FAFC;border-left:4px solid #F5B935;border-radius:6px;">
        <strong>Google Classroom Code (${escapeHtml(params.divisionName)}):</strong>
        <span style="font-family:monospace;font-size:16px;color:#0A1230;">${escapeHtml(params.classroomCode)}</span>
      </p>`
    : "";

  const html = renderEmailShell({
    campName: params.campName,
    preheader: `${params.studentFirstName} is officially approved for ${params.divisionName}!`,
    heading: `${params.studentFirstName} is approved for launch!`,
    bodyHtml: `
      <p style="margin:0 0 14px 0;">Hi ${escapeHtml(params.parentFirstName)},</p>
      <p style="margin:0 0 14px 0;">
        Great news—<strong>${escapeHtml(params.studentFirstName)}</strong> has been approved for the
        <strong>${escapeHtml(params.divisionName)}</strong> division at ${escapeHtml(params.campName)}
        (${escapeHtml(params.campDateRange)}).
      </p>
      ${codeBlock}
      <p style="margin:0 0 10px 0;"><strong>How to get started:</strong></p>
      <ol style="margin:0 0 14px 0;padding-left:20px;">
        <li style="margin-bottom:6px;">Visit the Login page and select <strong>I'm a Student</strong>.</li>
        <li style="margin-bottom:6px;">Sign in with the student username and password you created during registration (you can reset it anytime from your Parent Dashboard).</li>
        <li>Click the big gold <strong>Join Class</strong> button on camp mornings!</li>
      </ol>
    `,
    ctaLabel: "Open Login Page",
    ctaUrl: params.loginUrl,
  });

  const text = [
    `Hi ${params.parentFirstName},`,
    "",
    `Great news! ${params.studentFirstName} has been approved for ${params.divisionName} at ${params.campName} (${params.campDateRange}).`,
    params.classroomCode
      ? `Google Classroom Code (${params.divisionName}): ${params.classroomCode}`
      : "",
    "",
    "How to get started:",
    "1. Visit the Login page and choose 'I'm a Student'.",
    "2. Sign in with the student username and password you created at registration.",
    "3. Click the big gold Join Class button on camp mornings!",
    "",
    `Log in here: ${params.loginUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, text };
}

export function renderRegistrationWaitlistedEmail(params: {
  parentFirstName: string;
  studentFirstName: string;
  divisionName: string;
  campName: string;
}): RenderedEmail {
  const subject = `Waitlist confirmation — ${params.campName}`;

  const html = renderEmailShell({
    campName: params.campName,
    preheader: `${params.studentFirstName} is on the ${params.divisionName} waitlist.`,
    heading: "You're on the waitlist!",
    bodyHtml: `
      <p style="margin:0 0 14px 0;">Hi ${escapeHtml(params.parentFirstName)},</p>
      <p style="margin:0 0 14px 0;">
        Thank you for registering <strong>${escapeHtml(params.studentFirstName)}</strong>.
        Because the <strong>${escapeHtml(params.divisionName)}</strong> division is currently full,
        we have added ${escapeHtml(params.studentFirstName)} to our priority waitlist.
      </p>
      <p style="margin:0;">
        If a seat opens up, our team will notify you right away by email. Thank you for your interest in ${escapeHtml(params.campName)}!
      </p>
    `,
  });

  const text = [
    `Hi ${params.parentFirstName},`,
    "",
    `Thank you for registering ${params.studentFirstName} for ${params.campName}.`,
    `Because ${params.divisionName} is currently full, we have added ${params.studentFirstName} to our priority waitlist and will email you immediately if a seat opens.`,
  ].join("\n");

  return { subject, html, text };
}

export function renderCampStartsMondayEmail(params: {
  parentFirstName: string;
  studentFirstName: string;
  divisionName: string;
  startDateLabel: string;
  dashboardUrl: string;
  campName: string;
}): RenderedEmail {
  const subject = `Camp starts Monday! Get ready for ${params.campName}`;

  const html = renderEmailShell({
    campName: params.campName,
    preheader: `${params.campName} launches ${params.startDateLabel}!`,
    heading: "T-minus countdown: camp starts Monday!",
    bodyHtml: `
      <p style="margin:0 0 14px 0;">Hi ${escapeHtml(params.parentFirstName)},</p>
      <p style="margin:0 0 14px 0;">
        We are excited to welcome <strong>${escapeHtml(params.studentFirstName)}</strong>
        (${escapeHtml(params.divisionName)}) to <strong>${escapeHtml(params.campName)}</strong>
        starting <strong>${escapeHtml(params.startDateLabel)}</strong>!
      </p>
      <p style="margin:0 0 10px 0;"><strong>Quick launch checklist:</strong></p>
      <ul style="margin:0 0 14px 0;padding-left:20px;">
        <li style="margin-bottom:6px;">Test your student login on the website ahead of time.</li>
        <li style="margin-bottom:6px;">Check your division's session time (shown automatically in Eastern Time and your local time zone).</li>
        <li>Remember: no lab supplies needed—just bring curiosity!</li>
      </ul>
    `,
    ctaLabel: "Open Mission Control",
    ctaUrl: params.dashboardUrl,
  });

  const text = [
    `Hi ${params.parentFirstName},`,
    "",
    `${params.campName} starts ${params.startDateLabel}! We can't wait to welcome ${params.studentFirstName} (${params.divisionName}).`,
    "",
    "Quick checklist:",
    "- Test your student login on the website ahead of time.",
    "- Check your session time (shown in ET and your local time).",
    "- No lab supplies needed—just curiosity!",
    "",
    `Open Mission Control: ${params.dashboardUrl}`,
  ].join("\n");

  return { subject, html, text };
}

export function renderAnnouncementEmail(params: {
  title: string;
  message: string;
  actionLabel?: string | null;
  actionHref?: string | null;
  campName: string;
  siteUrl: string;
}): RenderedEmail {
  const subject = `[${params.campName}] ${params.title}`;
  const resolvedUrl =
    params.actionHref && params.actionHref.startsWith("/")
      ? `${params.siteUrl.replace(/\/+$/, "")}${params.actionHref}`
      : (params.actionHref ?? undefined);

  const html = renderEmailShell({
    campName: params.campName,
    preheader: params.message.slice(0, 110),
    heading: params.title,
    bodyHtml: `<p style="margin:0;white-space:pre-line;">${escapeHtml(params.message)}</p>`,
    ctaLabel: params.actionLabel ?? undefined,
    ctaUrl: resolvedUrl,
  });

  const text = [
    params.title,
    "",
    params.message,
    resolvedUrl
      ? `\n${params.actionLabel ?? "Learn more"}: ${resolvedUrl}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, text };
}

export function renderContactNotificationEmail(params: {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  staffInboxUrl: string;
  campName: string;
}): RenderedEmail {
  const emailSubject = `[Contact Inquiry] ${params.subject}`;

  const html = renderEmailShell({
    campName: params.campName,
    preheader: `New message from ${params.senderName}: ${params.subject}`,
    heading: "New Contact Form Inquiry",
    bodyHtml: `
      <p style="margin:0 0 8px 0;"><strong>From:</strong> ${escapeHtml(params.senderName)} (${escapeHtml(params.senderEmail)})</p>
      <p style="margin:0 0 14px 0;"><strong>Subject:</strong> ${escapeHtml(params.subject)}</p>
      <div style="padding:14px 16px;background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;white-space:pre-line;">${escapeHtml(params.message)}</div>
    `,
    ctaLabel: "Open Staff Inbox",
    ctaUrl: params.staffInboxUrl,
  });

  const text = [
    "New Contact Form Inquiry",
    `From: ${params.senderName} (${params.senderEmail})`,
    `Subject: ${params.subject}`,
    "",
    params.message,
    "",
    `Staff Inbox: ${params.staffInboxUrl}`,
  ].join("\n");

  return { subject: emailSubject, html, text };
}
