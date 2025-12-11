# **App Name**: Saudi LMS SaaS

## Core Features:

- Multi-Tenant Setup: Isolate data based on `companyId` and enable white-labeling with logo and color customization from Firestore, allowing brand customization.
- Course Builder: Create courses with sections for Video, PDF, and Text content, supporting blended learning with offline session management.
- SCORM Player: Integrate a SCORM 1.2/2004 and xAPI compliant player for interactive e-learning content using a dedicated viewer component.
- Automated points and badges system: Triggered by the completion of courses; configure points and badge assignments. Check to qualify 'Fast Learner' badge.
- Certificate Generator: Automatically generate PDF certificates with dynamic information and a QR code for validation after course completion.
- Training Request Workflow: Enable employees to request external courses through an approval chain managed via Firestore and trigger notifications at each step.
- AI-Powered Content Suggestions: AI tool to suggest relevant learning paths and external courses based on employee roles and historical learning data. This tool personalizes the learning experience, suggesting the courses employees may want to take, or training centers may want to add to the marketplace.

## Style Guidelines:

- Primary color: Google Blue (#4285F4) to reinforce trust and a professional, calming environment.
- Background color: Very light desaturated blue (#F0F4F8) as a subtle, unobtrusive backdrop that increases contrast.
- Accent color: Soft Green (#67B979) to highlight accomplishments and positive feedback moments.
- Body and headline font: 'Inter', a sans-serif font for a clean, readable interface.
- Use minimalist line icons from Phosphor or Tabler Icons to maintain a clean and modern aesthetic.
- Incorporate generous whitespace with padding of at least `p-8` for main containers, ensuring a calm and focused user experience. Utilize soft cards (`bg-white`, `rounded-2xl`, `border-slate-100`) to group content.
- Implement subtle, unobtrusive transitions and animations to enhance user engagement without distracting from the learning content.