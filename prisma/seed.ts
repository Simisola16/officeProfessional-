import { PrismaClient, FaqCategory, PricingStatus, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  DEFAULT_BRAND_CONFIG,
  DEFAULT_CLOSING_CTA,
  DEFAULT_CREDENTIALS_CONFIG,
  DEFAULT_HERO_CONTENT,
  DEFAULT_TRUST_PILLARS,
  DEFAULT_WHY_US_PILLARS,
  SITE_CONTENT_KEYS,
} from "../src/config/brand";

const prisma = new PrismaClient();

async function seedAdmin() {
  const email = (process.env.ADMIN_SEED_EMAIL || "admin@officeprofessionals.example")
    .trim()
    .toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD?.trim();
  const fullName =
    process.env.ADMIN_SEED_NAME?.trim() || "Platform Administrator";

  if (!password || password.length < 10) {
    throw new Error(
      "ADMIN_SEED_PASSWORD must be set in .env and be at least 10 characters long before running db:seed."
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: {
      fullName,
      role: Role.SUPER_ADMIN,
      isActive: true,
    },
    create: {
      email,
      passwordHash,
      fullName,
      role: Role.SUPER_ADMIN,
      isActive: true,
      emailVerifiedAt: new Date(),
    },
  });

  console.log(`Seeded SUPER_ADMIN account: ${email}`);
}

async function seedCategoriesAndProducts() {
  const categories = [
    {
      slug: "business-plans",
      name: "Business Plans",
      description:
        "Complete cloud productivity, Exchange Online email, Teams collaboration, and enterprise security suites for organizations up to 300 users.",
      sortOrder: 1,
    },
    {
      slug: "desktop-apps",
      name: "Office Apps",
      description:
        "Desktop, web, and mobile Microsoft 365 Office applications paired with OneDrive cloud storage without hosted email.",
      sortOrder: 2,
    },
    {
      slug: "personal-family",
      name: "Personal & Family",
      description:
        "Microsoft 365 productivity applications, OneDrive cloud storage, and personal security features for individuals and households.",
      sortOrder: 3,
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categories) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        sortOrder: cat.sortOrder,
        isActive: true,
      },
      create: {
        ...cat,
        isActive: true,
      },
    });
    categoryMap.set(cat.slug, record.id);
  }

  // IMPORTANT: Pricing and subscription terms are intentionally UNCONFIGURED (null)
  // so no fabricated prices or contract terms are ever published.
  // Configure real monthly/annual rates & terms inside Admin Dashboard -> Products.
  const products = [
    {
      slug: "microsoft-365-business-basic",
      sku: "M365-BUS-BASIC",
      name: "Microsoft 365 Business Basic",
      categorySlug: "business-plans",
      badgeText: "Cloud Essentials",
      shortDescription:
        "Cloud-first productivity with custom business email, Microsoft Teams, 1 TB OneDrive storage per user, and web & mobile Office apps.",
      fullDescription:
        "Microsoft 365 Business Basic equips organizations with essential cloud collaboration and communication tools without desktop Office installation. Teams get professional custom-domain email powered by Exchange Online, online meetings and chat through Microsoft Teams, SharePoint team sites for intranet files, 1 TB of OneDrive cloud storage per user, and browser and mobile versions of Word, Excel, PowerPoint, and Outlook.",
      targetAudience:
        "Startups, remote and frontline teams, and businesses that primarily work in the browser or already rely on cloud-first collaboration and professional email.",
      seatMinimum: 1,
      seatMaximum: 300,
      userLimitLabel: "Up to 300 users",
      mailboxSummary: "50 GB Exchange Online mailbox + custom domain email",
      storageSummary: "1 TB OneDrive cloud storage per user + SharePoint",
      securitySummary:
        "Standard security, Exchange Online Protection, multi-factor authentication",
      deviceCompatibility:
        "Modern web browsers on Windows, macOS, Linux, and mobile apps for iOS & Android (no desktop Office install)",
      includedApps: [
        { key: "word", name: "Word", tier: "web_mobile" },
        { key: "excel", name: "Excel", tier: "web_mobile" },
        { key: "powerpoint", name: "PowerPoint", tier: "web_mobile" },
        { key: "outlook", name: "Outlook", tier: "web_mobile" },
        { key: "teams", name: "Microsoft Teams", tier: "cloud_service" },
        { key: "exchange", name: "Exchange Online", tier: "cloud_service" },
        { key: "onedrive", name: "OneDrive", tier: "cloud_service" },
        { key: "sharepoint", name: "SharePoint", tier: "cloud_service" },
      ],
      keyFeatures: [
        "Web and mobile versions of Word, Excel, PowerPoint, and Outlook",
        "Custom business email with 50 GB Exchange Online mailbox per user",
        "1 TB of OneDrive cloud storage per user with file sharing",
        "Team chat, voice/video meetings, and file collaboration in Teams",
        "SharePoint team sites for shared organizational documents",
        "Automatic security updates and standard threat filtering",
      ],
      securityFeatures: [
        "Multi-factor authentication (MFA) support via Microsoft Entra",
        "Exchange Online Protection against spam and known malware",
        "Admin console controls for user access and password policies",
        "Encrypted data in transit and at rest in Microsoft cloud services",
      ],
      comparisonSpecs: {
        desktopApps: "Not included",
        webMobileApps: "Word, Excel, PowerPoint, Outlook",
        emailHosting: "Exchange Online (50 GB mailbox)",
        customDomain: "Included",
        oneDriveStorage: "1 TB per user",
        sharePoint: "Included",
        teamsMeetings: "Chat, call & online meetings",
        teamsWebinars: "Not included",
        defenderSecurity: "Exchange Online Protection",
        deviceManagement: "Basic mobile device management",
        entraId: "Microsoft Entra ID Free",
        infoProtection: "Standard controls",
        deviceInstalls: "Web & mobile access",
        userLimit: "Up to 300 users",
        extraTools: "Forms, Lists, Planner",
      },
      productFaqs: [
        {
          question: "Does Business Basic include desktop Word and Excel?",
          answer:
            "No. Microsoft 365 Business Basic includes web browser and mobile versions of Word, Excel, PowerPoint, and Outlook. If your team requires installed desktop applications on PC or Mac, consider Microsoft 365 Business Standard or Business Premium.",
        },
        {
          question: "Can we use our own company domain for email?",
          answer:
            "Yes. Exchange Online supports custom domains (for example, name@yourcompany.com). Our team can also assist with DNS verification and email migration.",
        },
        {
          question: "How is my subscription activated after purchase?",
          answer:
            "Once payment is verified server-side, our licensing team processes your order manually and delivers clear activation and tenant onboarding instructions to your registered email.",
        },
      ],
      isFeatured: true,
      sortOrder: 1,
    },
    {
      slug: "microsoft-365-business-standard",
      sku: "M365-BUS-STD",
      name: "Microsoft 365 Business Standard",
      categorySlug: "business-plans",
      badgeText: "Popular for Teams",
      shortDescription:
        "Full desktop Office applications plus business email, Microsoft Teams with webinars, SharePoint, and 1 TB OneDrive per user.",
      fullDescription:
        "Microsoft 365 Business Standard brings together full installed desktop applications—Word, Excel, PowerPoint, and Outlook—with enterprise-ready cloud services including Exchange Online, Microsoft Teams with webinar hosting, SharePoint team sites, OneDrive storage, Microsoft Loop collaborative workspaces, and Clipchamp video editing.",
      targetAudience:
        "Growing SMEs, offices, and hybrid teams that rely on installed desktop Office apps alongside integrated business email, video meetings, and cloud file sharing.",
      seatMinimum: 1,
      seatMaximum: 300,
      userLimitLabel: "Up to 300 users",
      mailboxSummary: "50 GB Exchange Online mailbox + custom domain email",
      storageSummary: "1 TB OneDrive cloud storage per user + SharePoint",
      securitySummary:
        "Standard security, Exchange Online Protection, multi-factor authentication",
      deviceCompatibility:
        "Desktop, web & mobile — install on up to 5 PCs/Macs, 5 tablets, and 5 phones per user",
      includedApps: [
        { key: "word", name: "Word", tier: "desktop_web" },
        { key: "excel", name: "Excel", tier: "desktop_web" },
        { key: "powerpoint", name: "PowerPoint", tier: "desktop_web" },
        { key: "outlook", name: "Outlook", tier: "desktop_web" },
        { key: "onenote", name: "OneNote", tier: "desktop_web" },
        { key: "teams", name: "Microsoft Teams", tier: "cloud_service" },
        { key: "exchange", name: "Exchange Online", tier: "cloud_service" },
        { key: "onedrive", name: "OneDrive", tier: "cloud_service" },
        { key: "sharepoint", name: "SharePoint", tier: "cloud_service" },
        { key: "loop", name: "Microsoft Loop", tier: "cloud_service" },
        { key: "clipchamp", name: "Clipchamp", tier: "cloud_service" },
      ],
      keyFeatures: [
        "Desktop, web, and mobile Word, Excel, PowerPoint, and Outlook",
        "Install Office apps on up to 5 PCs/Macs, 5 tablets, and 5 phones per user",
        "Custom-domain business email with 50 GB mailbox (Exchange Online)",
        "1 TB OneDrive cloud storage per user with real-time co-authoring",
        "Host interactive webinars with attendee registration in Microsoft Teams",
        "Includes SharePoint, Microsoft Loop, Clipchamp, and Bookings",
      ],
      securityFeatures: [
        "Multi-factor authentication (MFA) and security defaults",
        "Exchange Online Protection filtering spam, phishing, and malware",
        "Centralized Microsoft 365 admin center for license & access management",
        "OneDrive ransomware recovery and version history",
      ],
      comparisonSpecs: {
        desktopApps: "Word, Excel, PowerPoint, Outlook, OneNote",
        webMobileApps: "Word, Excel, PowerPoint, Outlook",
        emailHosting: "Exchange Online (50 GB mailbox)",
        customDomain: "Included",
        oneDriveStorage: "1 TB per user",
        sharePoint: "Included",
        teamsMeetings: "Chat, call & online meetings",
        teamsWebinars: "Included with registration",
        defenderSecurity: "Exchange Online Protection",
        deviceManagement: "Basic mobile device management",
        entraId: "Microsoft Entra ID Free",
        infoProtection: "Standard controls",
        deviceInstalls: "5 PCs/Macs + 5 tablets + 5 phones / user",
        userLimit: "Up to 300 users",
        extraTools: "Loop, Clipchamp, Bookings, Forms, Planner",
      },
      productFaqs: [
        {
          question: "How many devices can each licensed user install Office on?",
          answer:
            "Each user license covers installation of Microsoft 365 desktop apps on up to 5 PCs or Macs, 5 tablets, and 5 mobile devices simultaneously.",
        },
        {
          question: "Can we upgrade from Business Basic to Business Standard later?",
          answer:
            "Yes. Organizations can mix plans within the same Microsoft 365 tenant or upgrade seats as team requirements grow. Contact our team for upgrade assistance.",
        },
        {
          question: "Does it support offline document editing?",
          answer:
            "Yes. Because desktop applications are installed locally on Windows and macOS, users can edit documents offline and automatically sync changes to OneDrive or SharePoint when reconnected.",
        },
      ],
      isFeatured: true,
      sortOrder: 2,
    },
    {
      slug: "microsoft-365-business-premium",
      sku: "M365-BUS-PREM",
      name: "Microsoft 365 Business Premium",
      categorySlug: "business-plans",
      badgeText: "Advanced Security",
      shortDescription:
        "Everything in Business Standard plus advanced cyberthreat protection, endpoint management (Intune), Entra ID P1, and data protection.",
      fullDescription:
        "Microsoft 365 Business Premium is built for security-conscious organizations requiring full productivity applications alongside comprehensive identity, endpoint, and information protection. It adds Microsoft Defender for Business, Microsoft Intune device management, Microsoft Entra ID P1 (including Conditional Access), and Microsoft Purview Information Protection on top of everything in Business Standard.",
      targetAudience:
        "Organizations handling sensitive business, financial, legal, or customer data, regulated businesses, distributed workforces with company or BYOD endpoints, and scaling SMEs.",
      seatMinimum: 1,
      seatMaximum: 300,
      userLimitLabel: "Up to 300 users",
      mailboxSummary: "50 GB Exchange Online mailbox + archiving & protection",
      storageSummary: "1 TB OneDrive cloud storage per user + SharePoint",
      securitySummary:
        "Defender for Business, Microsoft Intune, Entra ID P1, Purview Information Protection",
      deviceCompatibility:
        "Desktop, web & mobile — up to 5 PCs/Macs, 5 tablets, and 5 phones per user, with remote Intune management",
      includedApps: [
        { key: "word", name: "Word", tier: "desktop_web" },
        { key: "excel", name: "Excel", tier: "desktop_web" },
        { key: "powerpoint", name: "PowerPoint", tier: "desktop_web" },
        { key: "outlook", name: "Outlook", tier: "desktop_web" },
        { key: "teams", name: "Microsoft Teams", tier: "cloud_service" },
        { key: "exchange", name: "Exchange Online", tier: "cloud_service" },
        { key: "onedrive", name: "OneDrive", tier: "cloud_service" },
        { key: "sharepoint", name: "SharePoint", tier: "cloud_service" },
        { key: "defender", name: "Defender for Business", tier: "cloud_service" },
        { key: "intune", name: "Microsoft Intune", tier: "cloud_service" },
        { key: "entra", name: "Entra ID P1", tier: "cloud_service" },
        { key: "purview", name: "Microsoft Purview", tier: "cloud_service" },
      ],
      keyFeatures: [
        "All desktop, web, mobile apps and cloud services from Business Standard",
        "Microsoft Defender for Business endpoint detection & cyberthreat defence",
        "Microsoft Intune to manage and remotely wipe Windows, macOS, iOS & Android devices",
        "Microsoft Entra ID P1 with Conditional Access policies",
        "Email encryption, sensitivity labels, and Data Loss Prevention (DLP)",
        "Exchange Online Archiving and shared computer activation support",
      ],
      securityFeatures: [
        "Microsoft Defender for Business (endpoint security & anti-ransomware)",
        "Defender for Office 365 Plan 1 (Safe Links & Safe Attachments)",
        "Microsoft Intune MDM & MAM policy enforcement",
        "Conditional Access and single sign-on via Microsoft Entra ID P1",
        "Microsoft Purview sensitivity labels, message encryption & DLP",
      ],
      comparisonSpecs: {
        desktopApps: "Word, Excel, PowerPoint, Outlook, OneNote",
        webMobileApps: "Word, Excel, PowerPoint, Outlook",
        emailHosting: "Exchange Online (50 GB + Archiving)",
        customDomain: "Included",
        oneDriveStorage: "1 TB per user",
        sharePoint: "Included",
        teamsMeetings: "Chat, call & online meetings",
        teamsWebinars: "Included with registration",
        defenderSecurity: "Defender for Business + Safe Links/Attachments",
        deviceManagement: "Microsoft Intune (full MDM/MAM)",
        entraId: "Microsoft Entra ID P1 (Conditional Access)",
        infoProtection: "Sensitivity labels, DLP & encryption",
        deviceInstalls: "5 PCs/Macs + 5 tablets + 5 phones / user",
        userLimit: "Up to 300 users",
        extraTools: "Loop, Clipchamp, Bookings, Windows Autopilot",
      },
      productFaqs: [
        {
          question: "What separates Business Premium from Business Standard?",
          answer:
            "Business Premium adds advanced cybersecurity, identity, and endpoint management capabilities—specifically Microsoft Defender for Business, Defender for Office 365 Plan 1, Microsoft Intune, Microsoft Entra ID P1 (Conditional Access), and Microsoft Purview data protection.",
        },
        {
          question: "Can we protect remote employee laptops with Business Premium?",
          answer:
            "Yes. Microsoft Intune lets IT administrators enforce device compliance policies, encryption settings, app rules, and selective remote wipe of company data on enrolled or lost devices.",
        },
        {
          question: "Do you offer deployment support for security policies?",
          answer:
            "Yes. Use our Business Solutions quote request form to scope Conditional Access, MFA enforcement, Intune rollout, or migration assistance.",
        },
      ],
      isFeatured: true,
      sortOrder: 3,
    },
    {
      slug: "microsoft-365-apps-for-business",
      sku: "M365-APPS-BUS",
      name: "Microsoft 365 Apps for Business",
      categorySlug: "desktop-apps",
      badgeText: "Apps Only",
      shortDescription:
        "Desktop, web, and mobile Office applications with 1 TB OneDrive storage per user for teams that already have email hosting.",
      fullDescription:
        "Microsoft 365 Apps for Business provides the latest installed desktop, web, and mobile versions of Word, Excel, PowerPoint, Outlook, and OneNote alongside 1 TB of OneDrive cloud storage per user. Designed specifically for businesses that do not need Exchange Online business email hosting, SharePoint intranet sites, or Microsoft Teams included in the bundle.",
      targetAudience:
        "Organizations that already host email elsewhere (or maintain separate Exchange licensing) and simply need licensed, always-up-to-date desktop Office applications plus OneDrive.",
      seatMinimum: 1,
      seatMaximum: 300,
      userLimitLabel: "Up to 300 users",
      mailboxSummary: "Not included (bring your existing email hosting)",
      storageSummary: "1 TB OneDrive cloud storage per user",
      securitySummary: "Standard Microsoft cloud updates & OneDrive protection",
      deviceCompatibility:
        "Desktop, web & mobile — install on up to 5 PCs/Macs, 5 tablets, and 5 phones per user",
      includedApps: [
        { key: "word", name: "Word", tier: "desktop_web" },
        { key: "excel", name: "Excel", tier: "desktop_web" },
        { key: "powerpoint", name: "PowerPoint", tier: "desktop_web" },
        { key: "outlook", name: "Outlook", tier: "desktop_web" },
        { key: "onenote", name: "OneNote", tier: "desktop_web" },
        { key: "onedrive", name: "OneDrive", tier: "cloud_service" },
      ],
      keyFeatures: [
        "Always up-to-date desktop versions of Word, Excel, PowerPoint, and Outlook",
        "Web and mobile editing access across supported browsers and devices",
        "Install on up to 5 PCs/Macs, 5 tablets, and 5 smartphones per user",
        "1 TB OneDrive cloud storage per user with version history",
        "Real-time co-authoring and automatic cloud save",
        "Commercial licensing rights for up to 300 users",
      ],
      securityFeatures: [
        "Automatic monthly application security patches",
        "Encrypted OneDrive storage and file recovery history",
        "Centralized admin console license assignment",
      ],
      comparisonSpecs: {
        desktopApps: "Word, Excel, PowerPoint, Outlook, OneNote",
        webMobileApps: "Word, Excel, PowerPoint, Outlook",
        emailHosting: "Not included",
        customDomain: "Not applicable (no Exchange mailbox)",
        oneDriveStorage: "1 TB per user",
        sharePoint: "Not included",
        teamsMeetings: "Not included",
        teamsWebinars: "Not included",
        defenderSecurity: "Standard app updates",
        deviceManagement: "Not included",
        entraId: "Basic directory access",
        infoProtection: "Standard controls",
        deviceInstalls: "5 PCs/Macs + 5 tablets + 5 phones / user",
        userLimit: "Up to 300 users",
        extraTools: "OneDrive file sync",
      },
      productFaqs: [
        {
          question: "Is business email included with Apps for Business?",
          answer:
            "No. Outlook desktop application is included so you can connect an existing mailbox, but Exchange Online email hosting is not bundled. For hosted custom-domain email, select Business Basic, Business Standard, or Business Premium.",
        },
        {
          question: "Can we pair this with Microsoft Teams or Exchange later?",
          answer:
            "Yes, or you can switch users to Business Standard or Business Premium when you are ready to consolidate email, Teams, and SharePoint.",
        },
      ],
      isFeatured: true,
      sortOrder: 4,
    },
    {
      slug: "microsoft-365-personal",
      sku: "M365-PERSONAL",
      name: "Microsoft 365 Personal",
      categorySlug: "personal-family",
      badgeText: "Individual",
      shortDescription:
        "Productivity applications, 1 TB OneDrive cloud storage, and personal security features for one individual across up to 5 devices.",
      fullDescription:
        "Microsoft 365 Personal gives one user full access to desktop, web, and mobile versions of Word, Excel, PowerPoint, Outlook, and OneNote across Windows, macOS, iOS, and Android, paired with 1 TB of secure OneDrive cloud storage, ad-free Outlook personal email, and Microsoft Defender personal security features.",
      targetAudience:
        "Individual users, students, and home users seeking personal desktop Office applications and 1 TB of cloud backup across their devices.",
      seatMinimum: 1,
      seatMaximum: 10,
      userLimitLabel: "1 person",
      mailboxSummary: "Ad-free Outlook.com personal email (50 GB)",
      storageSummary: "1 TB OneDrive cloud storage",
      securitySummary: "Microsoft Defender personal security & ransomware recovery",
      deviceCompatibility:
        "Sign in across up to 5 devices simultaneously (PC, Mac, iPhone, iPad, Android)",
      includedApps: [
        { key: "word", name: "Word", tier: "desktop_web" },
        { key: "excel", name: "Excel", tier: "desktop_web" },
        { key: "powerpoint", name: "PowerPoint", tier: "desktop_web" },
        { key: "outlook", name: "Outlook", tier: "desktop_web" },
        { key: "onenote", name: "OneNote", tier: "desktop_web" },
        { key: "onedrive", name: "OneDrive", tier: "cloud_service" },
        { key: "defender", name: "Microsoft Defender", tier: "cloud_service" },
        { key: "clipchamp", name: "Clipchamp", tier: "cloud_service" },
      ],
      keyFeatures: [
        "Licensed for 1 individual user for personal use",
        "Desktop, web, and mobile Word, Excel, PowerPoint, Outlook, and OneNote",
        "1 TB OneDrive cloud storage with Personal Vault protection",
        "Simultaneous sign-in on up to 5 devices (Windows, macOS, iOS, Android)",
        "Ad-free Outlook email and calendar",
        "Microsoft Defender personal device & data protection",
      ],
      securityFeatures: [
        "OneDrive Personal Vault with identity verification",
        "Ransomware detection and file recovery in OneDrive",
        "Microsoft Defender app alerts for personal devices",
      ],
      comparisonSpecs: {
        desktopApps: "Word, Excel, PowerPoint, Outlook, OneNote",
        webMobileApps: "Word, Excel, PowerPoint, Outlook",
        emailHosting: "Ad-free personal Outlook.com (no Exchange)",
        customDomain: "Not included",
        oneDriveStorage: "1 TB (1 user)",
        sharePoint: "Not included",
        teamsMeetings: "Personal Teams only",
        teamsWebinars: "Not included",
        defenderSecurity: "Microsoft Defender (personal)",
        deviceManagement: "Not included",
        entraId: "Microsoft Account (personal)",
        infoProtection: "Personal Vault",
        deviceInstalls: "Up to 5 simultaneous devices",
        userLimit: "1 person",
        extraTools: "Clipchamp, Microsoft Editor",
      },
      productFaqs: [
        {
          question: "Should my company buy Personal or a Business plan?",
          answer:
            "Organizations needing commercial usage rights, centralized administration, shared SharePoint sites, or custom-domain Exchange email should choose a Microsoft 365 Business plan.",
        },
        {
          question: "Can I use Microsoft 365 Personal on both my laptop and phone?",
          answer:
            "Yes. You can sign in on up to 5 devices at the same time across Windows, macOS, iPad, iPhone, and Android.",
        },
      ],
      isFeatured: true,
      sortOrder: 5,
    },
    {
      slug: "microsoft-365-family",
      sku: "M365-FAMILY",
      name: "Microsoft 365 Family",
      categorySlug: "personal-family",
      badgeText: "Up to 6 People",
      shortDescription:
        "Share desktop Office apps, up to 6 TB total OneDrive storage (1 TB per person), and Family Safety features with up to 6 people.",
      fullDescription:
        "Microsoft 365 Family lets you share a single household subscription with up to 6 people. Each member uses their own separate Microsoft account with full desktop, web, and mobile Office applications, their own private 1 TB of OneDrive cloud storage (up to 6 TB total across 6 users), ad-free Outlook personal email, Microsoft Defender personal protection, and Microsoft Family Safety features.",
      targetAudience:
        "Households and families wanting separate private OneDrive storage and desktop Office applications for up to 6 individuals.",
      seatMinimum: 1,
      seatMaximum: 10,
      userLimitLabel: "1 to 6 people",
      mailboxSummary: "Ad-free Outlook.com personal email per member",
      storageSummary: "Up to 6 TB total OneDrive (1 TB private per person)",
      securitySummary: "Microsoft Defender personal security + Family Safety app",
      deviceCompatibility:
        "Each of the 6 people can sign in on up to 5 devices simultaneously (PC, Mac, iOS, Android)",
      includedApps: [
        { key: "word", name: "Word", tier: "desktop_web" },
        { key: "excel", name: "Excel", tier: "desktop_web" },
        { key: "powerpoint", name: "PowerPoint", tier: "desktop_web" },
        { key: "outlook", name: "Outlook", tier: "desktop_web" },
        { key: "onenote", name: "OneNote", tier: "desktop_web" },
        { key: "onedrive", name: "OneDrive", tier: "cloud_service" },
        { key: "defender", name: "Microsoft Defender", tier: "cloud_service" },
        { key: "familysafety", name: "Family Safety", tier: "cloud_service" },
      ],
      keyFeatures: [
        "Shareable with up to 6 people under one subscription",
        "Private 1 TB OneDrive cloud storage per person (up to 6 TB combined)",
        "Desktop, web, and mobile Word, Excel, PowerPoint, Outlook, and OneNote",
        "Each member can sign in on up to 5 devices simultaneously",
        "Microsoft Family Safety app for screen time & digital content filters",
        "Microsoft Defender personal security alerts across connected devices",
      ],
      securityFeatures: [
        "Separate private OneDrive and Personal Vault per member",
        "Ransomware detection and file recovery",
        "Microsoft Defender personal device security",
        "Microsoft Family Safety parental controls",
      ],
      comparisonSpecs: {
        desktopApps: "Word, Excel, PowerPoint, Outlook, OneNote",
        webMobileApps: "Word, Excel, PowerPoint, Outlook",
        emailHosting: "Ad-free personal Outlook.com per person",
        customDomain: "Not included",
        oneDriveStorage: "1 TB per person (up to 6 TB total)",
        sharePoint: "Not included",
        teamsMeetings: "Personal Teams only",
        teamsWebinars: "Not included",
        defenderSecurity: "Microsoft Defender (personal)",
        deviceManagement: "Family Safety controls",
        entraId: "Individual Microsoft Accounts",
        infoProtection: "Private Personal Vault per user",
        deviceInstalls: "Up to 5 simultaneous devices per person",
        userLimit: "1 to 6 people",
        extraTools: "Family Safety, Clipchamp, Microsoft Editor",
      },
      productFaqs: [
        {
          question: "Can other family members see my OneDrive files?",
          answer:
            "No. Each person invited to the subscription signs in with their own private Microsoft account and receives their own separate 1 TB OneDrive storage unless they explicitly share a file or folder.",
        },
        {
          question: "How many total devices are supported?",
          answer:
            "Each of the up to 6 members can install Office apps and stay signed in on up to 5 devices at the same time.",
        },
      ],
      isFeatured: true,
      sortOrder: 6,
    },
  ];

  for (const p of products) {
    const categoryId = categoryMap.get(p.categorySlug);
    if (!categoryId) throw new Error(`Missing category: ${p.categorySlug}`);

    const existing = await prisma.product.findUnique({
      where: { slug: p.slug },
      select: { id: true, monthlyPriceKobo: true, annualPriceKobo: true, pricingStatus: true, subscriptionTerms: true },
    });

    if (existing) {
      // Preserve admin-configured pricing and subscription terms on re-seed
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          name: p.name,
          categoryId,
          badgeText: p.badgeText,
          shortDescription: p.shortDescription,
          fullDescription: p.fullDescription,
          targetAudience: p.targetAudience,
          seatMinimum: p.seatMinimum,
          seatMaximum: p.seatMaximum,
          userLimitLabel: p.userLimitLabel,
          mailboxSummary: p.mailboxSummary,
          storageSummary: p.storageSummary,
          securitySummary: p.securitySummary,
          deviceCompatibility: p.deviceCompatibility,
          includedApps: p.includedApps,
          keyFeatures: p.keyFeatures,
          securityFeatures: p.securityFeatures,
          comparisonSpecs: p.comparisonSpecs,
          productFaqs: p.productFaqs,
          isFeatured: p.isFeatured,
          sortOrder: p.sortOrder,
        },
      });
    } else {
      await prisma.product.create({
        data: {
          slug: p.slug,
          sku: p.sku,
          name: p.name,
          categoryId,
          badgeText: p.badgeText,
          shortDescription: p.shortDescription,
          fullDescription: p.fullDescription,
          targetAudience: p.targetAudience,
          pricingStatus: PricingStatus.UNCONFIGURED,
          monthlyPriceKobo: null,
          annualPriceKobo: null,
          currency: "USD",
          subscriptionTerms: null,
          seatMinimum: p.seatMinimum,
          seatMaximum: p.seatMaximum,
          userLimitLabel: p.userLimitLabel,
          mailboxSummary: p.mailboxSummary,
          storageSummary: p.storageSummary,
          securitySummary: p.securitySummary,
          deviceCompatibility: p.deviceCompatibility,
          includedApps: p.includedApps,
          keyFeatures: p.keyFeatures,
          securityFeatures: p.securityFeatures,
          comparisonSpecs: p.comparisonSpecs,
          productFaqs: p.productFaqs,
          isFeatured: p.isFeatured,
          isActive: true,
          sortOrder: p.sortOrder,
        },
      });
    }
  }

  console.log(`Seeded ${categories.length} categories and ${products.length} Microsoft 365 products.`);
}

async function seedFaqs() {
  const existingCount = await prisma.faq.count();
  if (existingCount > 0) {
    console.log(`FAQs already seeded (${existingCount} records). Skipping overwrite.`);
    return;
  }

  const faqs = [
    {
      category: FaqCategory.GENERAL,
      question: "Are you an official part of Microsoft Corporation?",
      answer:
        "No. We operate as an independent cloud solutions and Microsoft 365 licensing reseller. Any official Microsoft partner status or certification is only displayed when verifiable credentials are explicitly published on this website.",
      showOnHomepage: true,
      sortOrder: 1,
    },
    {
      category: FaqCategory.LICENSING,
      question: "How do I choose between Business Basic, Standard, and Premium?",
      answer:
        "Choose Business Basic if your team only needs web/mobile Office apps, custom business email, Teams, and OneDrive. Choose Business Standard if you also need installed desktop apps (Word, Excel, PowerPoint, Outlook) and Teams webinars. Choose Business Premium if you want advanced cybersecurity, Microsoft Intune endpoint management, and Entra ID P1 Conditional Access.",
      showOnHomepage: true,
      sortOrder: 2,
    },
    {
      category: FaqCategory.BILLING,
      question: "How is pricing determined for Microsoft 365 plans?",
      answer:
        "All published USD monthly and annual rates are managed directly by our team via the platform catalogue to ensure accuracy. For plans currently marked as quote-only or for custom multi-seat deployments, submit a quote request and we will provide a written breakdown before you commit.",
      showOnHomepage: true,
      sortOrder: 3,
    },
    {
      category: FaqCategory.DEPLOYMENT,
      question: "How quickly do I receive my subscription after paying?",
      answer:
        "We verify every payment server-side and fulfil orders through a guided manual review process—we do not release unverified automated keys. Once your order is confirmed, our team sends clear activation instructions and onboarding steps to your email and customer account dashboard.",
      showOnHomepage: true,
      sortOrder: 4,
    },
    {
      category: FaqCategory.DEPLOYMENT,
      question: "Can you migrate our existing business emails to Exchange Online?",
      answer:
        "Yes. We provide domain verification, DNS configuration (MX, SPF, DKIM, DMARC), mailbox creation, and structured email migration from existing providers. Request a quote on our Business Solutions page with your current mail platform and seat count.",
      showOnHomepage: true,
      sortOrder: 5,
    },
    {
      category: FaqCategory.BILLING,
      question: "Which payment methods are supported?",
      answer:
        "When online checkout is enabled, payments are processed securely through Paystack or Flutterwave with full server-side verification. Organizations can also request a manual invoice or tailored quotation for bulk licensing and deployment engagements.",
      showOnHomepage: true,
      sortOrder: 6,
    },
    {
      category: FaqCategory.LICENSING,
      question: "Can an organization mix different Microsoft 365 plans?",
      answer:
        "Yes. Many businesses assign Business Basic to frontline or browser-only staff, Business Standard to core office teams, and Business Premium to executives, finance, or IT personnel inside the same tenant.",
      showOnHomepage: false,
      sortOrder: 7,
    },
    {
      category: FaqCategory.LICENSING,
      question: "What is the maximum number of users on Microsoft 365 Business plans?",
      answer:
        "Microsoft 365 Business plans (Basic, Standard, Premium, and Apps for Business) support up to 300 users per plan. For organizations exceeding 300 seats, request a quote so our team can discuss enterprise licensing paths.",
      showOnHomepage: false,
      sortOrder: 8,
    },
    {
      category: FaqCategory.SUPPORT,
      question: "How can I track an order or get activation help?",
      answer:
        "Signed-in customers can monitor orders, subscription details, and support tickets in the Account portal. Guest buyers can also check live status anytime via the Order Tracking page using their order number and email address.",
      showOnHomepage: false,
      sortOrder: 9,
    },
    {
      category: FaqCategory.SUPPORT,
      question: "How do I manage renewals or add seats later?",
      answer:
        "You can review active subscription summaries inside your Account portal or submit a support or quote request to adjust seat counts or coordinate upcoming renewals.",
      showOnHomepage: false,
      sortOrder: 10,
    },
  ];

  await prisma.faq.createMany({ data: faqs });
  console.log(`Seeded ${faqs.length} FAQs.`);
}

async function seedSiteContent() {
  const entries = [
    { key: SITE_CONTENT_KEYS.BRAND, value: DEFAULT_BRAND_CONFIG },
    { key: SITE_CONTENT_KEYS.CREDENTIALS, value: DEFAULT_CREDENTIALS_CONFIG },
    { key: SITE_CONTENT_KEYS.HERO, value: DEFAULT_HERO_CONTENT },
    { key: SITE_CONTENT_KEYS.TRUST, value: DEFAULT_TRUST_PILLARS },
    { key: SITE_CONTENT_KEYS.WHY_US, value: DEFAULT_WHY_US_PILLARS },
    { key: SITE_CONTENT_KEYS.CLOSING_CTA, value: DEFAULT_CLOSING_CTA },
  ];

  for (const entry of entries) {
    await prisma.siteContent.upsert({
      where: { key: entry.key },
      update: {}, // Never overwrite admin-customized copy on re-seed
      create: {
        key: entry.key,
        value: entry.value as unknown as object,
      },
    });
  }
  console.log(`Seeded default SiteContent blocks.`);
}

async function main() {
  await seedAdmin();
  await seedCategoriesAndProducts();
  await seedFaqs();
  await seedSiteContent();
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Database seed completed successfully.");
  })
  .catch(async (err) => {
    const code = (err as { code?: string })?.code;
    if (code === "P2031") {
      console.error(
        "\nDatabase seed failed (P2031): Prisma requires MongoDB to run as a replica set (or MongoDB Atlas).\n" +
          "Your current DATABASE_URL points to a standalone MongoDB instance.\n" +
          "Options:\n" +
          "  1. MongoDB Atlas: set DATABASE_URL=\"mongodb+srv://<user>:<password>@<cluster>.mongodb.net/office_professionals?retryWrites=true&w=majority\"\n" +
          "  2. Docker Compose: run `docker compose up -d` (auto-initializes rs0) and set DATABASE_URL=\"mongodb://localhost:27017/office_professionals?replicaSet=rs0\"\n" +
          "  3. Local MongoDB (v6/7/8/9): enable `replication.replSetName: rs0` in mongod.cfg, restart MongoDB, and run `mongosh --eval \"rs.initiate()\"`\n"
      );
    } else {
      console.error("Database seed failed:", err);
    }
    await prisma.$disconnect();
    process.exit(1);
  });
