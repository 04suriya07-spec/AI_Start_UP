# AI Lead Nurturing Sequence (n8n)

An automated lead nurturing workflow that captures leads, logs them to Google Sheets, filters business emails, and sends AI-personalized outreach sequences — all on autopilot.

## What It Does

1. **Captures leads** via a webhook (connect to any form, website, or CRM)
2. **Logs every lead** to a Google Sheet for tracking
3. **Filters business leads** — skips @gmail, @yahoo, @hotmail addresses
4. **Generates personalized welcome email** using GPT-4o-mini based on lead's name and company
5. **Sends the welcome email** via Gmail immediately
6. **Waits 3 days** automatically
7. **Generates a follow-up email** referencing the first contact
8. **Sends the follow-up email** via Gmail

## Requirements

- n8n (self-hosted or n8n Cloud at https://n8n.io)
- OpenAI API key (GPT-4o-mini — ~$0.001 per lead)
- Google account with Sheets + Gmail access

## ROI — What This Saves You

| Task | Manual Time | Automated Time |
|------|-------------|----------------|
| Logging lead to spreadsheet | 2 min/lead | 0 sec |
| Writing personalized welcome email | 8 min/lead | 0 sec |
| Scheduling follow-up | 3 min/lead | 0 sec |
| Writing follow-up email | 6 min/lead | 0 sec |
| **Total per lead** | **~19 min** | **~2 sec** |

At 50 leads/week, this saves **~16 hours/week** of manual work.

## Setup

See `setup-guide.md` for full step-by-step instructions.

**Quick start:**
1. Import `workflow.json` to n8n
2. Add credentials: OpenAI, Google Sheets, Gmail
3. Update Google Sheet ID in the Sheets node
4. Activate the workflow
5. Point your lead form to the webhook URL

## File Structure

```
workflow.json                   # Import this into n8n
setup-guide.md                  # Full setup instructions
email-templates/
  welcome.html                  # Welcome email HTML template
  followup.html                 # Follow-up email HTML template
```

## Customization

- **Change the wait period**: Edit the Wait node (default: 3 days)
- **Edit email tone**: Modify the OpenAI node prompts
- **Add more steps**: Duplicate email nodes + wait nodes for Day 7, Day 14
- **Add Slack alerts**: Add a Slack node after the IF node for hot leads
- **Use your own templates**: Replace OpenAI output with the HTML templates

## Pricing to Resell

This workflow handles unlimited leads. OpenAI costs approximately:
- $0.001 per lead (2 email generations at GPT-4o-mini pricing)
- 1,000 leads = ~$1 in AI costs
