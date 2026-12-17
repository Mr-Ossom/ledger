export const TERMS_VERSION = '1.0';

export const TERMS_SECTIONS = [
  {
    title: '1. Your account',
    body: 'These terms govern your use of CoreLedger. If you use it for a business, you confirm that you are authorised to act for that business. Keep your sign-in details secure and contact support if you suspect someone else has accessed your account.',
  },
  {
    title: '2. Your business records',
    body: 'CoreLedger helps you record sales, expenses, inventory and customer credit. You are responsible for the accuracy of the information you enter and for having permission to record any customer information you provide. Keep copies of records you need. Review exported reports and AI-assisted entries before relying on them for accounting, tax or business decisions.',
  },
  {
    title: '3. Mobile Money and AI features',
    body: 'Mobile Money charges are processed through Paystack and the relevant mobile network. Check the amount and recipient before submitting a charge and verify the payment status before treating it as paid. When configured, AI-assisted entry and insights may send the text you enter or summaries of your records to Groq or Anthropic. Avoid entering customer names or phone numbers in AI prompts.',
  },
  {
    title: '4. Bank ledger access',
    body: 'Accepting these terms does not give any bank access to your ledger. If bank sharing is available, you choose separately whether to approve a specific bank’s request. Review the bank name, purpose, records requested and access period before approving. You can revoke future access. Revocation does not retrieve copies already lawfully exported by the bank.',
  },
  {
    title: '5. How CoreLedger uses your information',
    body: 'CoreLedger uses your account and business records to operate your account, maintain your ledger, provide the features you use and support the service. Firebase helps handle sign-in and record storage. Payment details required to process Mobile Money are sent through Supabase to Paystack. CoreLedger records the terms version and the time you accept it. Contact support to ask about access to or correction of your personal information.',
  },
  {
    title: '6. Changes and support',
    body: 'CoreLedger will show updated terms in the app and ask you to accept a new version before continuing. For questions about these terms, your account or your records, email support@coreledger.app.',
  },
];
