// Add a project: copy one line and change it.
// type is 'Web', 'App' or 'Digital'. Leave url as "" to show the card without a link.
// Leave image as "" if there is no screenshot. stat shows a big number in place of a screenshot.
const PROJECTS = [
  { name: 'techcadd websites', type: 'Web', text: 'Branch websites with course pages and lead forms.', url: 'https://techcaddmohali.com/', image: 'images/projects/techcadd.jpg' },
  { name: 'Musani Law', type: 'Web', text: 'Responsive website for an immigration law firm.', url: 'https://musanilaw.com/', image: 'images/projects/musani-law.jpg' },
  { name: 'Mandi Law Group', type: 'Web', text: 'Website for a New York immigration law firm.', url: 'https://mandilawgroup.com/', image: 'images/projects/mandi-law.jpg' },
  { name: 'Invoice Office', type: 'Web', text: 'Development, on-page SEO and performance tuning.', url: 'https://invoiceoffice.com/', image: 'images/projects/invoice-office.jpg' },
  { name: 'Interview-Prep.app', type: 'App', text: 'AI-powered interview practice and resume help.', url: 'https://interview-prep.app/', image: 'images/projects/interview-prep.jpg' },
  { name: 'Audivox web auditor', type: 'App', text: 'Website audits, SEO checks and speed reports.', url: 'https://web-auditor.sukeerat.com/', image: 'images/projects/web-auditor.jpg' },
  { name: 'techcadd institute ERP', type: 'App', text: 'Leads, admissions, fees, classes and certificates.', url: 'https://admission.techcadd.com/', image: 'images/projects/institute-erp.jpg' },
  { name: 'Google Search Console', type: 'Digital', text: '45K+ impressions and 930 clicks in 3 months.', url: '', image: 'images/projects/gsc-techcadd.jpg' },
  { name: 'Website analytics', type: 'Digital', text: 'Musani Law visitors up 65% in 30 days.', url: '', image: 'images/projects/umami-musani.jpg' },
  { name: 'Drama streaming platform', type: 'Web', text: 'Short-drama streaming site with themes and VIP plans.', url: '', image: 'images/projects/drama-web.jpg' },
  { name: 'Drama streaming app', type: 'App', text: 'The same streaming platform as a phone app.', url: '', image: 'images/projects/drama-app.jpg' },
  { name: 'Shopping app', type: 'App', text: 'Flutter shopping app with a Laravel admin panel.', url: '', image: 'images/projects/cartova-app.jpg' },
  { name: 'E-commerce app builder', type: 'App', text: 'Flutter app builder with an admin panel.', url: '', image: 'images/projects/inallcart.jpg' },
  { name: 'Beauty and self-care store', type: 'Web', text: 'Online store with categories, combos and wishlist.', url: '', image: 'images/projects/beauty-store.jpg' },
  { name: 'Client Shopify store', type: 'Digital', text: '$403K in sales and 5,967 orders, Mar 2025 – Oct 2026.', url: '', image: 'images/projects/shopify-orders.jpg' },
  { name: 'Site speed', type: 'Digital', text: 'A 20%+ faster e-commerce platform after tuning.', url: '', image: 'images/projects/site-speed.svg' },
  { name: 'AI voice telecaller', type: 'Digital', text: 'Lead calls with n8n, Twilio, Groq AI and Sheets.', url: '', image: 'images/projects/ai-telecaller.svg' },
  { name: 'CCraft Solutions', type: 'Web', text: 'Website for the IT company I co-founded.', url: '', image: 'images/projects/ccraft-solutions.jpg' },
  { name: 'VirtualAcademy.in', type: 'App', text: 'Live online classes platform for techcadd.', url: 'https://virtualacademy.in/', image: 'images/projects/virtualacademy.jpg' },
  { name: 'Herbert Financial', type: 'Web', text: 'Client website with SEO and analytics setup.', url: 'https://herbert-financial.com/', image: 'images/projects/herbert-financial.jpg' },
  { name: 'Wellness clinic website', type: 'Web', text: 'Clinic website with services and online booking.', url: '', image: 'images/projects/dream-aesthetics.jpg' },
  { name: 'Cinema website', type: 'Web', text: 'Cinema website with show times and gallery.', url: '', image: 'images/projects/bh-cinemas.jpg' },
  { name: 'Study-abroad consultancy', type: 'Web', text: 'Website for a study-abroad and immigration consultant.', url: '', image: 'images/projects/pathmaker.jpg' },
  { name: 'College website', type: 'Web', text: 'College website, team project. I built the backend.', url: 'https://gpc-talwara.netlify.app/', image: 'images/projects/college.jpg' },
  { name: 'techcadd Android app', type: 'App', text: 'Android app built with Expo, with a Play Store build.', url: '', image: 'images/projects/techcadd-android.jpg' },
  { name: 'US Shopify store', type: 'Web', text: 'Shopify store built for the US market.', url: '', image: 'images/projects/us-shopify-store.svg' },
  { name: 'Home essentials store', type: 'Web', text: 'Online store for home essentials and appliances.', url: '', image: 'images/projects/home-essentials-store.svg' },
  { name: 'Daily Task Manager', type: 'App', text: 'Web app to create and track daily tasks.', url: '', image: 'images/projects/daily-task-manager.svg' },
  { name: 'Study Buddy', type: 'Web', text: 'A study hub with tutorials for students.', url: '', image: 'images/projects/study-buddy.jpg' }
];
