// src/app/policy/privacy/page.tsx
import { connectToDatabase } from "@/lib/mongodb";
import Settings from "@/models/Settings";

export default async function PrivacyPage() {
  await connectToDatabase();
  const siteSettings = await Settings.findOne({ key: "site" });

  const privacyContent = siteSettings?.value?.policies?.privacy || "<p>Not set yet</p>";

  return (
    <main className="max-w-3xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6">Privacy Policy</h1>
      <div
        className="prose max-w-none"
        dangerouslySetInnerHTML={{ __html: privacyContent }}
      />
    </main>
  );
}

// src/app/policy/terms/page.tsx
import { connectToDatabase } from "@/lib/mongodb";
import Settings from "@/models/Settings";

export default async function TermsPage() {
  await connectToDatabase();
  const siteSettings = await Settings.findOne({ key: "site" });

  const termsContent = siteSettings?.value?.policies?.terms || "<p>Not set yet</p>";

  return (
    <main className="max-w-3xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6">Terms & Conditions</h1>
      <div
        className="prose max-w-none"
        dangerouslySetInnerHTML={{ __html: termsContent }}
      />
    </main>
  );
}
