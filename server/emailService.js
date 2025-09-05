import nodemailer from 'nodemailer';
import ical from 'ical-generator';
import moment from 'moment-timezone';

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true, // use SSL
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

export const sendInvitationEmail = async (journalist, event) => {
  const eventDate = moment(event.date).format('YYYY-MM-DD');
  const startTime = moment.tz(`${eventDate} ${event.start_time}`, 'Asia/Jakarta');
  const endTime = moment.tz(`${eventDate} ${event.end_time}`, 'Asia/Jakarta');

  const cal = ical({
    domain: 'mediapulse.com',
    name: 'Media Pulse Event Invitation',
  });

  cal.createEvent({
    start: startTime,
    end: endTime,
    summary: event.name,
    description: event.description || '',
    location: event.location || '',
    organizer: { name: 'Media Pulse', email: process.env.EMAIL_USER },
  });

  const mailOptions = {
    from: `"Media Pulse" <${process.env.EMAIL_USER}>`,
    to: journalist.email,
    subject: `Invitation: ${event.name}`,
    html: `
      <h1>Invitation to ${event.name}</h1>
      <p>Dear ${journalist.name},</p>
      <p>You are invited to the following event:</p>
      <p><strong>Event:</strong> ${event.name}</p>
      <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
      <p><strong>Location:</strong> ${event.location || 'N/A'}</p>
      <p>${event.description || ''}</p>
      <p>Please submit your coverage here: <a href="http://localhost:5174/submit-coverage/${event.id}/${journalist.id}">Submit Coverage</a></p>
      <p>We look forward to seeing you there.</p>
      <p>Best regards,<br/>The Media Pulse Team</p>
    `,
    attachments: [
      {
        filename: 'invite.ics',
        content: cal.toString(),
        contentType: 'text/calendar',
      },
    ],
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Invitation email sent to ${journalist.email}`);
  } catch (error) {
    console.error(`Error sending email to ${journalist.email}:`, error);
  }
};

export const sendReminderEmail = async (journalist, event) => {
  const mailOptions = {
    from: `"Media Pulse" <${process.env.EMAIL_USER}>`,
    to: journalist.email,
    subject: `Reminder: ${event.name}`,
    html: `
      <h1>Reminder for ${event.name}</h1>
      <p>Dear ${journalist.name},</p>
      <p>This is a reminder for the upcoming event:</p>
      <p><strong>Event:</strong> ${event.name}</p>
      <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
      <p><strong>Location:</strong> ${event.location || 'N/A'}</p>
      <p>${event.description || ''}</p>
      <p>Please submit your coverage here: <a href="http://localhost:5174/submit-coverage/${event.id}/${journalist.id}">Submit Coverage</a></p>
      <p>We look forward to seeing you there.</p>
      <p>Best regards,<br/>The Media Pulse Team</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Reminder email sent to ${journalist.email}`);
  } catch (error) {
    console.error(`Error sending email to ${journalist.email}:`, error);
  }
};

export const sendPressReleaseEmail = async (journalist, pressRelease) => {
  const mailOptions = {
    from: `"Media Pulse" <${process.env.EMAIL_USER}>`,
    to: journalist.email,
    subject: `Press Release: ${pressRelease.name}`,
    html: `
      <h1>Press Release: ${pressRelease.name}</h1>
      <p>Dear ${journalist.name},</p>
      <p>Please find attached the latest press release titled "${pressRelease.name}".</p>
      ${pressRelease.embargo_date ? `<p><strong>Embargoed until: ${new Date(pressRelease.embargo_date).toLocaleString()}</strong></p>` : ''}
      <p>${pressRelease.description || ''}</p>
      <p>Please submit your coverage here: <a href="http://localhost:5174/submit-coverage/${pressRelease.id}/${journalist.id}">Submit Coverage</a></p>
      <p>Best regards,<br/>The Media Pulse Team</p>
    `,
    attachments: [
      {
        filename: pressRelease.file_path.split('/').pop(),
        path: pressRelease.file_path
      }
    ]
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Press release email sent to ${journalist.email}`);
  } catch (error) {
    console.error(`Error sending email to ${journalist.email}:`, error);
  }
};
