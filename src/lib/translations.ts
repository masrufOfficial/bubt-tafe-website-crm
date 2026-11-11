export type Language = "BN" | "EN";

export interface TranslationDictionary {
  nav: {
    officialBadge: string;
    brandSubtitle: string;
    courses: string;
    noticeBoard: string;
    about: string;
    contact: string;
    applyNow: string;
    adminPortal: string;
    internPortal: string;
    logout: string;
    currentLangLabel: string;
  };
  landing: {
    heroBadge: string;
    heroTitle1: string;
    heroTitle2: string;
    heroDesc: string;
    applyBtn: string;
    exploreBtn: string;
    stat1: string;
    stat2: string;
    stat3: string;
    liveNotices: string;
    viewAllNotices: string;
    pinnedNotice: string;
    readNotice: string;
    closeModal: string;
    coursesHeading: string;
    coursesSub: string;
    filterAll: string;
    filterIelts: string;
    filterIt: string;
    filterDesign: string;
    fee: string;
    schedule: string;
    seats: string;
    applyCourseBtn: string;
    viewDetails: string;
    whyTitle: string;
    whySub: string;
    ieltsTitle: string;
    ieltsDesc: string;
    ieltsPartnerBadge: string;
    ieltsFeature1: string;
    ieltsFeature2: string;
    ieltsFeature3: string;
    ieltsCta: string;
    campusTitle: string;
    campusSub: string;
    campusAddress: string;
    hours: string;
    phone: string;
    email: string;
    staffLogin: string;
    rightsReserved: string;
  };
  aboutCenter: {
    badge: string;
    title: string;
    subtitle: string;
    mainDescription: string;
    secondaryDescription: string;
    visionTitle: string;
    visionText: string;
    missionTitle: string;
    missionText: string;
    coreHighlights: string;
    highlightsBadge: string;
    ctaTitle: string;
    ctaSub: string;
    ctaBtn: string;
    stats: {
      graduates: string;
      graduatesLabel: string;
      placement: string;
      placementLabel: string;
      partners: string;
      partnersLabel: string;
      labs: string;
      labsLabel: string;
    };
    facilities: {
      labTitle: string;
      labDesc: string;
      certTitle: string;
      certDesc: string;
      projectTitle: string;
      projectDesc: string;
      careerTitle: string;
      careerDesc: string;
    };
  };
  admin: {
    dashboardTitle: string;
    dashboardSubtitle: string;
    portalBadge: string;
    switchPortal: string;
    logout: string;
    toggleLang: string;
    aiCopilotBtn: string;
    execReportBtn: string;
    tabs: {
      overview: string;
      interns: string;
      courses: string;
      admissions: string;
      invoices: string;
      aiAnalyst: string;
      landingCms: string;
    };
    stats: {
      totalRevenue: string;
      activeCourses: string;
      internWorkforce: string;
      totalAdmissions: string;
      passRate: string;
      collectedFees: string;
      pendingAdmissions: string;
      tasksActive: string;
    };
    actions: {
      addCourse: string;
      newIntern: string;
      assignTask: string;
      issueInvoice: string;
      downloadPdf: string;
      filter: string;
      search: string;
      exportData: string;
      viewDetails: string;
      edit: string;
      delete: string;
      save: string;
      cancel: string;
      confirm: string;
      status: string;
      actions: string;
      all: string;
      approve: string;
      reject: string;
    };
    cms: {
      tabHero: string;
      tabNotices: string;
      tabAbout: string;
      coverImageTitle: string;
      coverImageSubtitle: string;
      customUrl: string;
      presetLabel: string;
      preview: string;
      noticesTitle: string;
      noticesSubtitle: string;
      createNotice: string;
      editNotice: string;
      noticeTitle: string;
      noticeCategory: string;
      noticeContent: string;
      noticeLink: string;
      pinned: string;
      active: string;
      aboutTitle: string;
      aboutSubtitle: string;
      saveChanges: string;
      resetDefaults: string;
      savedSuccess: string;
    };
    tables: {
      studentName: string;
      course: string;
      batch: string;
      phone: string;
      date: string;
      status: string;
      action: string;
      invoiceNo: string;
      paidAmount: string;
      dueAmount: string;
      method: string;
      internName: string;
      role: string;
      department: string;
      taskTitle: string;
      assignedTo: string;
      deadline: string;
      priority: string;
    };
  };
  aiCopilot: {
    modalTitle: string;
    badge: string;
    subtitle: string;
    quickAnalysisTitle: string;
    btnMarketing: string;
    btnGrowth: string;
    btnInterns: string;
    btnCourses: string;
    btnEmail: string;
    btnExecutive: string;
    inputPlaceholder: string;
    sendBtn: string;
    welcomeMsg: string;
    thinking: string;
  };
}

export const translations: Record<Language, TranslationDictionary> = {
  BN: {
    nav: {
      officialBadge: "অফিসিয়াল ট্রেনিং সেন্টার",
      brandSubtitle: "টেকনিক্যাল অ্যান্ড ফার্দার এডুকেশন",
      courses: "কোর্সসমূহ",
      noticeBoard: "নোটিশ বোর্ড",
      about: "ট্রেনিং সেন্টার সম্পর্কে",
      contact: "যোগাযোগ",
      applyNow: "ভর্তির আবেদন",
      adminPortal: "এডমিন সিআরএম",
      internPortal: "ইন্টার্ন পোর্টাল",
      logout: "লগআউট",
      currentLangLabel: "বাংলা",
    },
    landing: {
      heroBadge: "স্পেশালাইজড প্রফেশনাল ও ভোকেশনাল স্কিল উইং",
      heroTitle1: "কর্মমুখী দক্ষতায় গড়ুন উজ্জ্বল ভবিষ্যৎ",
      heroTitle2: "BUBT TAFE ট্রেনিং সেন্টারে",
      heroDesc:
        "মিরপুর-২, ঢাকায় অবস্থিত বিইউবিটি তাফে ট্রেনিং সেন্টারে রয়েছে অভিজ্ঞ ট্রেইনার ও আধুনিক ল্যাব সুবিধা। ব্রিটিশ কাউন্সিল পার্টনারশিপে আইইএলটিএস, ওয়েব ডেভেলপমেন্ট, ইউআই/ইউএক্স ও এআই কোর্স করে নিজেকে গড়ে তুলুন জব-রেডি।",
      applyBtn: "ভর্তির আবেদন করুন",
      exploreBtn: "কোর্স ক্যাটালগ দেখুন",
      stat1: "১০০% প্র্যাকটিক্যাল ল্যাব",
      stat2: "১০% BUBT ওয়েভার",
      stat3: "ব্রিটিশ কাউন্সিল পার্টনার",
      liveNotices: "লাইভ নোটিশ ও ঘোষণা",
      viewAllNotices: "সকল নোটিশ দেখুন",
      pinnedNotice: "জরুরি নোটিশ",
      readNotice: "বিস্তারিত পড়ুন",
      closeModal: "বন্ধ করুন",
      coursesHeading: "আমাদের প্রফেশনাল কোর্সসমূহ",
      coursesSub: "ইন্ডাস্ট্রি-ডিমান্ড অনুযায়ী সাজানো কোর্সসমূহ যা আপনাকে দ্রুত ক্যারিয়ার গড়তে সাহায্য করবে।",
      filterAll: "সকল কোর্স",
      filterIelts: "IELTS ও ভাষা",
      filterIt: "আইটি ও সফটওয়্যার",
      filterDesign: "ডিজাইন ও মিডিয়া",
      fee: "কোর্স ফি",
      schedule: "ক্লাসের সময়:",
      seats: "সিট পূর্ণ:",
      applyCourseBtn: "এই কোর্সে ভর্তি হোন",
      viewDetails: "কোর্সের বিস্তারিত",
      whyTitle: "কেন বিইউবিটি তাফে ট্রেনিং সেন্টার বেছে নেবেন?",
      whySub: "হ্যান্ডস-অন প্রজেক্ট, আন্তর্জাতিক সার্টিফিকেট ও চাকরির প্রস্তুতিতে এগিয়ে থাকুন।",
      ieltsTitle: "ব্রিটিশ কাউন্সিল অফিসিয়াল IELTS রেজিস্ট্রেশন ও ট্রেনিং পার্টনার",
      ieltsDesc:
        "বিইউবিটি তাফে ট্রেনিং সেন্টারে রয়েছে অফিসিয়াল ব্রিটিশ কাউন্সিল মক টেস্ট সুবিধা এবং স্পিকিং ও রাইটিংয়ে ব্যান্ড ৭+ পাওয়ার স্পেশাল গাইডলাইন।",
      ieltsPartnerBadge: "অফিসিয়াল পার্টনার ট্রেনিং সেন্টার",
      ieltsFeature1: "ব্রিটিশ কাউন্সিল অনুমোদিত এক্সাম ভেন্যু ও রেজিস্ট্রেশন",
      ieltsFeature2: "প্রতি সপ্তাহে লাইভ মক টেস্ট ও ব্যক্তিগত ওয়ান-অন-ওয়ান ফিডব্যাক",
      ieltsFeature3: "ব্যান্ড ৭+ অভিজ্ঞ ট্রেইনারদের সমন্বিত অডিও-ভিজ্যুয়াল ক্লাস",
      ieltsCta: "IELTS ব্যাচে ভর্তি হোন",
      campusTitle: "ক্যাম্পাস ও যোগাযোগ",
      campusSub: "সরাসরি ভিজিট করে তথ্য ও ক্যারিয়ার কাউন্সেলিং গ্রহণ করুন।",
      campusAddress: "অফিস: রুম ৭০৩, বিল্ডিং ০৫, মেইন ক্যাম্পাস: প্লট # ৭৭-৭৮, রোড নং ৭, রূপনগর আবাসিক এলাকা, মিরপুর-২, ঢাকা-১২১৬",
      hours: "ট্রেনিং সময়: শনিবার (সকাল ১০:০০ - বিকাল ৫:০০)",
      phone: "+৮৮০ ১৩২৪ ৪৪৫০৫১",
      email: "tafe@bubt.edu.bd",
      staffLogin: "স্টাফ ও এডমিন লগইন",
      rightsReserved: "বাংলাদেশ ইউনিভার্সিটি অব বিজনেস অ্যান্ড টেকনোলজি (BUBT)। সর্বস্বত্ব সংরক্ষিত।",
    },
    aboutCenter: {
      badge: "আমাদের পরিচিতি",
      title: "BUBT TAFE ট্রেনিং সেন্টার পরিচিতি",
      subtitle: "টেকনিক্যাল ও পেশাগত কর্মমুখী শিক্ষায় এক অনন্য আধুনিক শিক্ষাকেন্দ্র",
      mainDescription:
        "বাংলাদেশ ইউনিভার্সিটি অব বিজনেস অ্যান্ড টেকনোলজি (BUBT)-এর আওতাধীন BUBT TAFE ট্রেনিং সেন্টার একটি আধুনিক, বাস্তবমুখী ও কারিগরি দক্ষতা উন্নয়ন প্রতিষ্ঠান। আধুনিক বিশ্বের সাথে তাল মিলিয়ে শিক্ষার্থীদের দেশি ও আন্তর্জাতিক বাজারে চাকরির উপযোগী ও আত্মনির্ভরশীল করে গড়ে তোলাই আমাদের প্রধান লক্ষ্য।",
      secondaryDescription:
        "আমাদের ট্রেনিং সেন্টারে অভিজ্ঞ ট্রেইনার ও ইন্ডাস্ট্রি বিশেষজ্ঞদের মাধ্যমে সরাসরি প্র্যাকটিক্যাল প্রজেক্ট বেসড ক্লাস করানো হয়। বিশ্বমানের কম্পিউটার ল্যাব, ওয়াইফাই সমৃদ্ধ ক্যাম্পাস এবং প্রতিটি শিক্ষার্থীর জন্য নিবিড় মনিটরিং ব্যবস্থা নিশ্চিত করা হয়েছে।",
      visionTitle: "আমাদের ভিশন (Vision)",
      visionText:
        "বাংলাদেশের তরুণ প্রজন্মকে উচ্চমানের কারিগরি, আইটি ও ভাষায় দক্ষ মানবসম্পদে রূপান্তর করে আন্তর্জাতিক পর্যায়ের প্রতিযোগিতায় বিজয়ী করা।",
      missionTitle: "আমাদের মিশন (Mission)",
      missionText:
        "ব্যবহারিক প্রশিক্ষণ, আধুনিক ল্যাব ও ইন্ডাস্ট্রি সার্টিফিকেশনের মাধ্যমে প্রতিটি শিক্ষার্থীকে প্রথম দিন থেকেই প্রফেশনাল ও ক্যারিয়ার-সচেতন হিসেবে গড়ে তোলা।",
      coreHighlights: "ট্রেনিং সেন্টারের মূল সুবিধাসমূহ",
      highlightsBadge: "Core Highlights",
      ctaTitle: "ট্রেনিং সেন্টারে আজই ভিজিট বা ক্যারিয়ার কাউন্সেলিং নিন",
      ctaSub: "আমাদের অভিজ্ঞ কাউন্সেলর ও ট্রেইনারদের সাথে সরাসরি পরামর্শ করুন।",
      ctaBtn: "কাউন্সেলিং বুক করুন",
      stats: {
        graduates: "৩,৫০০+",
        graduatesLabel: "সফল শিক্ষার্থী",
        placement: "৮৫%+",
        placementLabel: "ক্যারিয়ার প্লেসমেন্ট",
        partners: "২০+",
        partnersLabel: "ইন্ডাস্ট্রি পার্টনার",
        labs: "৪টি",
        labsLabel: "হাই-টেক ল্যাব",
      },
      facilities: {
        labTitle: "হাই-টেক আধুনিক কম্পিউটার ল্যাব",
        labDesc: "হাই-স্পিড ইন্টারনেট ও আধুনিক সফটওয়্যার সম্বলিত এয়ার-কন্ডিশন্ড প্র্যাকটিক্যাল কম্পিউটার ল্যাব সুবিধা।",
        certTitle: "আন্তর্জাতিক মানের ভেরিফায়েড সার্টিফিকেট",
        certDesc: "BUBT TAFE এবং ব্রিটিশ কাউন্সিল অনুমোদিত আন্তর্জাতিক ভেরিফিকেশন কোডসহ মানসম্মত সার্টিফিকেট।",
        projectTitle: "১০০% হ্যান্ডস-অন ইন্ডাস্ট্রি প্রজেক্ট",
        projectDesc: "প্রতিটি কোর্সে রিয়েল-ওয়ার্ল্ড ক্লায়েন্ট প্রজেক্ট ও পোর্টফোলিও তৈরির সুযোগ নিশ্চিত করা হয়।",
        careerTitle: "জব প্লেসমেন্ট ও ইন্টার্নশিপ সহায়তা",
        careerDesc: "কোর্স সমাপ্তির পর কর্পোরেট নেটওয়ার্কের মাধ্যমে সিভি রিভিউ, ইন্টারভিউ প্রস্তুতি ও ইন্টার্নশিপ সুযোগ।",
      },
    },
    admin: {
      dashboardTitle: "এডমিন কন্ট্রোল প্যানেল",
      dashboardSubtitle: "BUBT TAFE ট্রেনিং সেন্টার ম্যানেজমেন্ট অ্যান্ড অ্যানালিটিক্স",
      portalBadge: "সক্রিয় ট্রেনিং সেন্টার",
      switchPortal: "পোর্টাল পরিবর্তন",
      logout: "লগআউট",
      toggleLang: "English",
      aiCopilotBtn: "AI গ্রোথ অ্যানালিস্ট",
      execReportBtn: "এক্সিকিউটিভ রিপোর্ট ডাউনলোড",
      tabs: {
        overview: "সারসংক্ষেপ (Overview)",
        interns: "ইন্টার্ন কর্মী ব্যবস্থাপনা",
        courses: "কোর্স ও ব্যাচ ক্যাটালগ",
        admissions: "ভর্তি আবেদন পাইপলাইন",
        invoices: "মানি রিসিট ও ক্যাশলেজার",
        aiAnalyst: "AI গ্রোথ অ্যাসিস্ট্যান্ট",
        landingCms: "ল্যান্ডিং পেজ CMS",
      },
      stats: {
        totalRevenue: "মোট সংগৃহীত কোর্স ফি",
        activeCourses: "চলমান প্রফেশনাল কোর্স",
        internWorkforce: "সক্রিয় ইন্টার্ন টিম",
        totalAdmissions: "মোট নথিভুক্ত আবেদন",
        passRate: "কোর্স কমপ্লিশন রেট",
        collectedFees: "সংগৃহীত ক্যাশ ও ব্যাংক",
        pendingAdmissions: "অপেক্ষমান আবেদন",
        tasksActive: "চলমান ইন্টার্ন টাস্ক",
      },
      actions: {
        addCourse: "নতুন কোর্স যুক্ত করুন",
        newIntern: "নতুন ইন্টার্ন যোগ করুন",
        assignTask: "নতুন টাস্ক বরাদ্দ",
        issueInvoice: "মানি রিসিট ইস্যু করুন",
        downloadPdf: "PDF চালান তৈরি করুন",
        filter: "ফিল্টার",
        search: "অনুসন্ধান করুন...",
        exportData: "ডাটা এক্সপোর্ট",
        viewDetails: "বিস্তারিত দেখুন",
        edit: "সম্পাদনা",
        delete: "মুছে ফেলুন",
        save: "সংরক্ষণ করুন",
        cancel: "বাতিল",
        confirm: "নিশ্চিত করুন",
        status: "অবস্থা",
        actions: "অ্যাকশন",
        all: "সকল",
        approve: "অনুমোদন করুন",
        reject: "প্রত্যাখ্যান",
      },
      cms: {
        tabHero: "কভার ও ব্যানার",
        tabNotices: "নোটিশ বোর্ড",
        tabAbout: "ট্রেনিং সেন্টার পরিচিতি",
        coverImageTitle: "ল্যান্ডিং পেজ কভার ও হিরো ইমেজ",
        coverImageSubtitle: "ওয়েবসাইটের প্রধান কভার ইমেজ ও প্রিভিউ পরিবর্তন করুন",
        customUrl: "কাস্টম ইমেজের লিঙ্ক (URL)",
        presetLabel: "প্রস্তুতকৃত প্রিমিয়াম ব্যানার সিলেক্ট করুন",
        preview: "লাইভ প্রিভিউ",
        noticesTitle: "নোটিশ বোর্ড ব্যবস্থাপনা",
        noticesSubtitle: "ল্যান্ডিং পেজে জরুরি ঘোষণা ও ভর্তির নোটিশ পোস্ট করুন",
        createNotice: "নতুন নোটিশ যোগ করুন",
        editNotice: "নোটিশ সম্পাদনা",
        noticeTitle: "নোটিশের শিরোনাম",
        noticeCategory: "ক্যাটাগরি",
        noticeContent: "বিস্তারিত বিবরণ",
        noticeLink: "লিঙ্ক / বাটন পাথ",
        pinned: "পিন নোটিশ (টপে থাকবে)",
        active: "সক্রিয় থাকবে",
        aboutTitle: "ট্রেনিং সেন্টার পরিচিতি কন্টেন্ট",
        aboutSubtitle: "ল্যান্ডিং পেজের 'About Training Center' সেকশন সম্পাদনা করুন",
        saveChanges: "পরিবর্তনগুলো সংরক্ষণ করুন",
        resetDefaults: "ডিফল্ট কন্টেন্ট রিসেট",
        savedSuccess: "সফলভাবে সংরক্ষিত হয়েছে!",
      },
      tables: {
        studentName: "শিক্ষার্থীর নাম",
        course: "কোর্স",
        batch: "ব্যাচ",
        phone: "ফোন নম্বর",
        date: "আবেদনের তারিখ",
        status: "ভর্তি অবস্থা",
        action: "কার্যক্রম",
        invoiceNo: "রিসিট নং",
        paidAmount: "পরিশোধিত",
        dueAmount: "বকেয়া",
        method: "পেমেন্ট মাধ্যম",
        internName: "ইন্টার্নের নাম",
        role: "দায়িত্ব",
        department: "ডিপার্টমেন্ট",
        taskTitle: "টাস্কের নাম",
        assignedTo: "দায়িত্বপ্রাপ্ত",
        deadline: "শেষ সময়",
        priority: "অগ্রাধিকার",
      },
    },
    aiCopilot: {
      modalTitle: "BUBT TAFE AI Copilot",
      badge: "Marketing & Growth Engine",
      subtitle: "বাংলা ও ইংরেজিতে স্মার্ট অ্যানালিটিক্স ও গ্রোথ স্ট্র্যাটেজি",
      quickAnalysisTitle: "দ্রুত অ্যানালাইসিস:",
      btnMarketing: "মার্কেটিং ও লিড বৃদ্ধি",
      btnGrowth: "গ্রোথ ও রেভিনিউ মডেল",
      btnInterns: "ইন্টার্ন ওয়ার্কফ্লো অডিট",
      btnCourses: "কোর্স রেভিনিউ পারফরম্যান্স",
      btnEmail: "বাংলা ফলো-আপ কপি",
      btnExecutive: "এক্সিকিউটিভ ব্রিফিং",
      inputPlaceholder: "মার্কেটিং, রেভিনিউ, ইন্টার্ন টাস্ক বা কোর্স সম্পর্কে যেকোনো প্রশ্ন লিখুন...",
      sendBtn: "পাঠান",
      welcomeMsg:
        "স্বাগতম! আমি **BUBT TAFE AI Growth & Marketing Copilot**।\nআমি ভর্তি বৃদ্ধি, ডিজিটাল মার্কেটিং ক্যাম্পেইন স্ট্র্যাটেজি, কোর্স রেভিনিউ ফোরকাস্টিং এবং ইন্টার্ন পারফরম্যান্স অ্যানালাইসিস করতে প্রস্তুত।\n\nআপনি বাংলা বা ইংরেজিতে যেকোনো প্রশ্ন করতে পারেন!",
      thinking: "অ্যানালাইসিস করা হচ্ছে...",
    },
  },
  EN: {
    nav: {
      officialBadge: "Official Training Center",
      brandSubtitle: "Technical & Further Education",
      courses: "Courses",
      noticeBoard: "Notices",
      about: "About Center",
      contact: "Contact",
      applyNow: "Apply Now",
      adminPortal: "Admin CRM",
      internPortal: "Intern Portal",
      logout: "Logout",
      currentLangLabel: "English",
    },
    landing: {
      heroBadge: "Specialized Professional & Vocational Training Wing",
      heroTitle1: "Master Industry Skills at",
      heroTitle2: "BUBT TAFE Training Center",
      heroDesc:
        "Located in Mirpur-2, Dhaka, BUBT TAFE Training Center provides modern computer labs, industry-certified mentors, official British Council IELTS preparation, full-stack software engineering, UI/UX design, and AI automation to make you career-ready.",
      applyBtn: "Apply for Admission",
      exploreBtn: "Explore Course Catalog",
      stat1: "100% Practical Labs",
      stat2: "10% BUBT Student Waiver",
      stat3: "British Council Partner",
      liveNotices: "Live Notices & Announcements",
      viewAllNotices: "View All Notices",
      pinnedNotice: "Urgent Notice",
      readNotice: "Read Details",
      closeModal: "Close",
      coursesHeading: "Featured Training Programs",
      coursesSub: "Explore market-demanded programs engineered to accelerate your tech career and employment readiness.",
      filterAll: "All Courses",
      filterIelts: "IELTS & Language",
      filterIt: "IT & Software",
      filterDesign: "Design & Creative",
      fee: "Course Fee",
      schedule: "Class Schedule:",
      seats: "Enrolled:",
      applyCourseBtn: "Enroll in this Course",
      viewDetails: "Course Details",
      whyTitle: "Why Choose BUBT TAFE Training Center?",
      whySub: "Experience industry-standard practical training with recognized global credentials.",
      ieltsTitle: "Official British Council IELTS Registration & Training Partner",
      ieltsDesc:
        "BUBT TAFE Training Center offers authorized British Council exam booking, weekly mock evaluations, and specialized Band 7+ masterclasses led by seasoned examiners.",
      ieltsPartnerBadge: "Official Partner Training Center",
      ieltsFeature1: "British Council Authorized Exam Registration & Venue",
      ieltsFeature2: "Weekly Full-Length Mock Exams with 1-on-1 Feedback",
      ieltsFeature3: "Band 7+ Expert Trainers & Dedicated Audio-Visual Classrooms",
      ieltsCta: "Join IELTS Preparation Batch",
      campusTitle: "Campus & Contact Information",
      campusSub: "Visit us in person for campus tours and free career counseling.",
      campusAddress: "Office: Room 703, Building 05, Main Campus: Plot # 77-78, Road No. 7, Rupnagar R/A, Mirpur-2, Dhaka-1216, Bangladesh",
      hours: "Training Hours: Saturday (10:00 AM – 5:00 PM)",
      phone: "+880 1324 445051",
      email: "tafe@bubt.edu.bd",
      staffLogin: "Staff & Admin Login",
      rightsReserved: "Bangladesh University of Business and Technology (BUBT). All rights reserved.",
    },
    aboutCenter: {
      badge: "About Us",
      title: "About BUBT TAFE Training Center",
      subtitle: "A Premier Center of Technical Excellence and Career-Focused Vocational Education",
      mainDescription:
        "Operating under Bangladesh University of Business and Technology (BUBT), the BUBT TAFE Training Center is a premier destination for modern technical skill acquisition, vocational excellence, and professional certification. Our mission is to prepare graduates and working professionals for competitive national and international career opportunities.",
      secondaryDescription:
        "All programs are delivered by seasoned industry specialists utilizing project-driven methodologies. Students benefit from cutting-edge computer facilities, dedicated high-speed infrastructure, and personalized mentorship throughout their learning journey.",
      visionTitle: "Our Vision",
      visionText:
        "To empower youth with industry-standard technical, language, and technological competencies that position them as world-class innovators and leaders.",
      missionTitle: "Our Mission",
      missionText:
        "To provide rigorous, hands-on, practical education paired with recognized industry certifications that ensure day-one job readiness.",
      coreHighlights: "Core Training Center Facilities",
      highlightsBadge: "Core Highlights",
      ctaTitle: "Visit the Training Center or Schedule Career Counseling",
      ctaSub: "Speak directly with our career advisors and faculty mentors today.",
      ctaBtn: "Book Free Counseling",
      stats: {
        graduates: "3,500+",
        graduatesLabel: "Successful Graduates",
        placement: "85%+",
        placementLabel: "Placement & Internship Rate",
        partners: "20+",
        partnersLabel: "Corporate Partners",
        labs: "4",
        labsLabel: "High-Tech Labs",
      },
      facilities: {
        labTitle: "High-Tech Computer Laboratories",
        labDesc: "Air-conditioned labs outfitted with high-performance workstations and gigabit internet connectivity.",
        certTitle: "Internationally Recognized Certifications",
        certDesc: "Verifiable credentials endorsed by BUBT TAFE and accredited partners including the British Council.",
        projectTitle: "100% Hands-On Real World Projects",
        projectDesc: "Every course culminates in industry-standard deliverables to build a standout professional portfolio.",
        careerTitle: "Career Placement & Mentorship Support",
        careerDesc: "Direct assistance with CV refinement, technical interview prep, and corporate recruitment channels.",
      },
    },
    admin: {
      dashboardTitle: "Admin Control Center",
      dashboardSubtitle: "BUBT TAFE Training Center Management & Analytics Engine",
      portalBadge: "Active Training Center",
      switchPortal: "Switch Portal",
      logout: "Logout",
      toggleLang: "বাংলা",
      aiCopilotBtn: "AI Growth Analyst",
      execReportBtn: "Export Executive Report",
      tabs: {
        overview: "Overview & Analytics",
        interns: "Intern Workforce",
        courses: "Courses & Batches",
        admissions: "Admissions Pipeline",
        invoices: "Money Receipts & Invoices",
        aiAnalyst: "AI Growth Analyst",
        landingCms: "Landing Page CMS",
      },
      stats: {
        totalRevenue: "Total Fee Revenue",
        activeCourses: "Active Training Courses",
        internWorkforce: "Active Intern Team",
        totalAdmissions: "Total Enrolled Applications",
        passRate: "Course Completion Rate",
        collectedFees: "Cash & Digital Receipts",
        pendingAdmissions: "Pending Applications",
        tasksActive: "Active Intern Tasks",
      },
      actions: {
        addCourse: "Add New Course",
        newIntern: "Add New Intern",
        assignTask: "Assign Task",
        issueInvoice: "Issue Money Receipt",
        downloadPdf: "Download PDF Invoice",
        filter: "Filter",
        search: "Search records...",
        exportData: "Export Data",
        viewDetails: "View Details",
        edit: "Edit",
        delete: "Delete",
        save: "Save Changes",
        cancel: "Cancel",
        confirm: "Confirm",
        status: "Status",
        actions: "Actions",
        all: "All",
        approve: "Approve",
        reject: "Reject",
      },
      cms: {
        tabHero: "Cover & Banner",
        tabNotices: "Notice Board",
        tabAbout: "About Training Center",
        coverImageTitle: "Landing Page Cover & Hero Image",
        coverImageSubtitle: "Update the primary landing page banner and preview live changes",
        customUrl: "Custom Image URL",
        presetLabel: "Select from Curated University Presets",
        preview: "Live Preview",
        noticesTitle: "Notice Board Management",
        noticesSubtitle: "Publish admissions alerts, exam schedules, and public notices",
        createNotice: "Create New Notice",
        editNotice: "Edit Notice",
        noticeTitle: "Notice Headline",
        noticeCategory: "Category",
        noticeContent: "Notice Body / Details",
        noticeLink: "Action URL / Route",
        pinned: "Pin to Top (Priority)",
        active: "Publish Immediately",
        aboutTitle: "About Training Center Editorial Content",
        aboutSubtitle: "Customize mission, vision, statistics, and facilities on the landing page",
        saveChanges: "Save CMS Changes",
        resetDefaults: "Reset to Defaults",
        savedSuccess: "Changes saved successfully!",
      },
      tables: {
        studentName: "Student Name",
        course: "Course",
        batch: "Batch",
        phone: "Phone Number",
        date: "Application Date",
        status: "Status",
        action: "Action",
        invoiceNo: "Receipt No",
        paidAmount: "Paid Amount",
        dueAmount: "Due Balance",
        method: "Method",
        internName: "Intern Name",
        role: "Role",
        department: "Department",
        taskTitle: "Task Title",
        assignedTo: "Assigned To",
        deadline: "Deadline",
        priority: "Priority",
      },
    },
    aiCopilot: {
      modalTitle: "BUBT TAFE AI Copilot",
      badge: "Marketing & Growth Engine",
      subtitle: "Smart Analytics & Growth Strategy in Bengali and English",
      quickAnalysisTitle: "Quick Analysis:",
      btnMarketing: "Marketing & Leads",
      btnGrowth: "Growth & Revenue Model",
      btnInterns: "Intern Productivity Audit",
      btnCourses: "Course Performance",
      btnEmail: "Follow-up Copy",
      btnExecutive: "Executive Audit Brief",
      inputPlaceholder: "Ask about marketing ROI, revenue forecasts, intern tasks, or courses...",
      sendBtn: "Send",
      welcomeMsg:
        "Welcome! I am the **BUBT TAFE AI Growth & Marketing Copilot**.\nI am equipped to forecast course revenue, optimize digital marketing acquisition, audit intern productivity, and prepare executive briefings.\n\nFeel free to ask any question in English or Bengali!",
      thinking: "Analyzing platform data...",
    },
  },
};
