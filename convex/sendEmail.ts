"use node";

import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { Resend } from "resend";
import { render } from "@react-email/render";
import { WelcomeEmail } from "./emails/WelcomeEmail";
import { SubscriptionConfirmEmail } from "./emails/SubscriptionConfirmEmail";
import { ChangeNotificationEmail } from "./emails/ChangeNotificationEmail";

// "From" header used on all outbound email. Set via `bunx convex env set
// EMAIL_FROM "My App <noreply@example.com>"`.
const EMAIL_FROM = process.env.EMAIL_FROM ?? "Example <noreply@example.com>";

export const sendWelcomeEmail = internalAction({
  args: {
    to: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const resend = new Resend(process.env.RESEND_API_KEY);

    const html = await render(WelcomeEmail({ name: args.name, email: args.to }));

    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: args.to,
      subject: "Welcome to IRCC Tracker",
      html,
    });

    if (error) {
      await ctx.runMutation(internal.emailLog.logEmailSend, {
        to: args.to,
        subject: "Welcome to IRCC Tracker",
        template: "welcome",
        status: "failed",
        error: error.message,
        sentAt: Date.now(),
      });
      throw new Error(`Resend error: ${error.message}`);
    }

    await ctx.runMutation(internal.emailLog.logEmailSend, {
      to: args.to,
      subject: "Welcome to IRCC Tracker",
      template: "welcome",
      resendId: data?.id,
      status: "sent",
      sentAt: Date.now(),
    });

    return { success: true, resendId: data?.id };
  },
});

export const sendSubscriptionConfirmation = internalAction({
  args: {
    to: v.string(),
    category: v.string(),
    categoryLabel: v.string(),
  },
  handler: async (ctx, args) => {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const subject = `Subscribed to ${args.categoryLabel} updates`;

    const html = await render(
      SubscriptionConfirmEmail({
        email: args.to,
        categoryLabel: args.categoryLabel,
      }),
    );

    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: args.to,
      subject,
      html,
    });

    if (error) {
      await ctx.runMutation(internal.emailLog.logEmailSend, {
        to: args.to,
        subject,
        template: "subscription-confirm",
        status: "failed",
        error: error.message,
        sentAt: Date.now(),
      });
      throw new Error(`Resend error: ${error.message}`);
    }

    await ctx.runMutation(internal.emailLog.logEmailSend, {
      to: args.to,
      subject,
      template: "subscription-confirm",
      resendId: data?.id,
      status: "sent",
      sentAt: Date.now(),
    });

    return { success: true, resendId: data?.id };
  },
});

export const sendChangeNotification = internalAction({
  args: {
    to: v.string(),
    categoryLabel: v.string(),
    category: v.string(),
    oldProcessingTime: v.string(),
    newProcessingTime: v.string(),
    processingDirection: v.string(),
    peopleAheadText: v.optional(v.string()),
    dateEnrolled: v.string(),
  },
  handler: async (ctx, args) => {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const subject = `${args.categoryLabel} processing time updated`;

    const html = await render(
      ChangeNotificationEmail({
        email: args.to,
        categoryLabel: args.categoryLabel,
        oldProcessingTime: args.oldProcessingTime,
        newProcessingTime: args.newProcessingTime,
        processingDirection: args.processingDirection as
          | "faster"
          | "slower"
          | "unchanged",
        peopleAheadText: args.peopleAheadText,
        dateEnrolled: args.dateEnrolled,
      }),
    );

    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: args.to,
      subject,
      html,
    });

    if (error) {
      await ctx.runMutation(internal.emailLog.logEmailSend, {
        to: args.to,
        subject,
        template: "change-notification",
        status: "failed",
        error: error.message,
        sentAt: Date.now(),
      });
      throw new Error(`Resend error: ${error.message}`);
    }

    await ctx.runMutation(internal.emailLog.logEmailSend, {
      to: args.to,
      subject,
      template: "change-notification",
      resendId: data?.id,
      status: "sent",
      sentAt: Date.now(),
    });

    return { success: true, resendId: data?.id };
  },
});
