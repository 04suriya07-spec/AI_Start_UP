# Setup Guide — Lead Nurturing Sequence

## Prerequisites
- n8n instance (self-hosted or n8n Cloud)
- Google account (for Sheets + Gmail)
- OpenAI API key

---

## Step 1: Import the Workflow

1. Open your n8n instance
2. Click **Workflows** in the left sidebar
3. Click **Import from file**
4. Select `workflow.json` from this folder
5. The workflow will open in the editor

---

## Step 2: Set Up Credentials

### OpenAI API Key
1. In n8n, go to **Settings > Credentials**
2. Click **Add Credential** > search for **OpenAI**
3. Paste your API key from https://platform.openai.com/api-keys
4. Name it `OpenAI Account` (must match the credential name in workflow nodes)
5. Save

### Google Sheets OAuth
1. Go to **Settings > Credentials** > **Add Credential** > **Google Sheets OAuth2 API**
2. Follow the OAuth flow — you'll need to authorize n8n to access your Google account
3. Name it `Google Sheets Account`
4. Save

### Gmail OAuth
1. Go to **Settings > Credentials** > **Add Credential** > **Gmail OAuth2**
2. Follow the OAuth flow — authorize access to send emails
3. Name it `Gmail Account`
4. Save

---

## Step 3: Configure Google Sheets

1. Create a new Google Sheet named **Leads**
2. Add these column headers in row 1: `Name`, `Email`, `Company`, `Source`, `Date`, `Status`
3. Copy the Sheet ID from the URL:
   `https://docs.google.com/spreadsheets/d/**SHEET_ID_HERE**/edit`
4. In n8n, open the **Google Sheets - Log Lead** node
5. Replace `YOUR_GOOGLE_SHEET_ID` with your actual Sheet ID

---

## Step 4: Update Sender Info

1. Open both **Gmail** nodes
2. Update the `senderName` option to your actual name/company
3. Update the subject lines if desired

---

## Step 5: Customize Email Content

The workflow uses OpenAI to generate personalized emails dynamically. To customize:

1. Open **OpenAI - Generate Welcome Email** node
2. Edit the system prompt to match your company's voice and offer
3. Do the same for **OpenAI - Generate Follow-up Email**

Alternatively, use the HTML templates in `/email-templates/` by hardcoding them as the Gmail message body instead of using OpenAI generation.

---

## Step 6: Test the Webhook

1. Click **Activate** toggle to enable the workflow
2. Find the Webhook URL in the **Webhook - New Lead** node (click the node > copy URL)
3. Test with cURL:

```bash
curl -X POST https://your-n8n.com/webhook/new-lead \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@acmecorp.com",
    "company": "Acme Corp",
    "source": "website"
  }'
```

4. Check your Google Sheet — a new row should appear
5. Check Gmail sent folder — welcome email should be sent within seconds

---

## Step 7: Integrate with Your Website

Add this JavaScript to your lead capture form:

```javascript
async function submitLead(formData) {
  await fetch('https://your-n8n.com/webhook/new-lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: formData.name,
      email: formData.email,
      company: formData.company,
      source: 'website-contact-form'
    })
  });
}
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Emails not sending | Check Gmail OAuth credential is authorized |
| Sheet not updating | Verify Sheet ID and column headers match exactly |
| OpenAI errors | Check API key has billing enabled |
| Webhook not triggering | Make sure workflow is **Active** |
| Personal emails not filtered | Check IF node conditions in n8n editor |

---

## Customization Ideas
- Add a Slack notification node for high-value leads
- Add a Typeform/Airtable node to sync data
- Change the wait period (3 days) to any interval
- Add a third email at day 7
- Add lead scoring logic before the IF node
