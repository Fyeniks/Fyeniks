// Miniaturki Custom w zamówieniach i kalkulatorze. Zmień na true, gdy będą dostępne.
window.CUSTOM_THUMBNAILS = false;

// Ustaw true, aby zobaczyć przykładowe projekty i opinie.
window.SHOW_DEMOS = false;

// Licznik na stronie głównej pojawi się po osiągnięciu tej liczby wyświetleń.
window.MIN_PORTFOLIO_VIEWS = 20;

// Quick Add. Każdy link wklej w osobnym wierszu między znakami `.
// t = Simple, tt = Custom, n = bez miniatury w galerii. Nowe wpisy dodawaj na dole.
// Po t/tt/n podaj login Twitcha z @ lub bez, np. t Ironmouse.
// Format: short lub shorts = Short, video = zwykły film. Bez opcji decyduje link (/shorts/ = Short).
// Typ: com lub commission = zlecenie, fan = fan edit, concept = projekt własny, none = bez etykiety.
// Na końcu możesz dopisać | Tytuł | @Twórca. Login Twitcha ma pierwszeństwo przed nazwą twórcy.
// Przykład: https://www.youtube.com/shorts/XXXXXXXXXXX t Ironmouse com
window.QUICK_ADD = `

`;

// OPINIE KLIENTÓW
window.REVIEWS = [
  // {nick:"Nazwa", twitch:"login", stars:5, text:"Treść opinii"},
];

window.SITE = {
  footerParticles: 'mix', // "balls", "triangles", "squares" lub "mix"
  brand: {
    name: 'Fyeniks',
    role: 'Video Editor · Motion Designer',
    profileKicker: "Hi, it's",
    roleLine: 'Video Editor · Motion Designer',
    eyebrow: 'MADE FOR CREATORS',
    aboutIndex: '01 / FYENIKS',
    aboutTitle: "Let's expand your",
    aboutAccent: 'digital footprint.',
    previousBios: [
      'I’m a video editor based in Poland. I make Shorts and YouTube highlights from VTuber streams. When I’m away from Premiere, I’m usually drawing, gaming, coding or listening to music.',
      'I turn streams into Shorts and YouTube highlights for VTubers and creators. I also design thumbnails. Outside the edit, I’m usually drawing, gaming, coding or listening to music.',
      'I’m a freelance video editor focused on VTubers, streamers, and online creators. I’m also a motion designer and aspiring illustrator with a passion for gaming, programming and music.',
    ],
    aboutLines: [
      'Hiiii! I’m Fyeniks! I’m a freelance video editor focused on VTubers, streamers,',
      'and online creators. I’m also a web developer, motion designer and aspiring illustrator',
      'with a passion for gaming, programming and music.',
    ],
  },

  promo: {
    enabled: false,
    text: '',
    href: 'commission.html',
  },

  analytics: {
    measurementId: 'G-CKY2YRPNYQ',
  },

  twitchStatus: {
    enabled: true,
    channel: 'fyeniks',

    endpoint: 'https://decapi.me/twitch/uptime?channel={channel}',
  },

  links: {
    email: 'mailto:fyeniksparty@gmail.com',
    twitch: 'https://twitch.tv/fyeniks',
    youtube: 'https://youtube.com/@fyeniks',
    youtubeRaw: 'https://youtube.com/@fyeniksraw',
    youtubeClips: 'https://youtube.com/@fyeniksclips',
    x: 'https://x.com/Fyeniks',
    discord: 'https://discord.com/users/Fyeniks',
    tiktok: 'https://www.tiktok.com/@fyeniks_',
    instagram: 'https://www.instagram.com/fyeniks_/',
    ytjobs: 'https://ytjobs.co/talent/vitrine/505761',

    googleDrive: 'https://drive.google.com/',
  },

  socials: [
    {
      key: 'twitch',
      label: 'Twitch',
      handle: '@fyeniks',
      icon: 'twitch',
      showOnHome: true,
      featured: 'twitch',
    },
    {
      key: 'youtube',
      label: 'YouTube',
      handle: '@fyeniks',
      icon: 'youtube',
      showOnHome: true,
      featured: 'youtube',
    },
    {
      key: 'x',
      label: 'X / Twitter',
      handle: '@Fyeniks',
      icon: 'x',
      showOnHome: true,
      featured: 'x',
    },
    {
      key: 'discord',
      label: 'Discord',
      handle: '@Fyeniks',
      icon: 'discord',
      showOnHome: true,
      contactNote: 'FASTEST RESPONSE',
    },
    {
      key: 'youtubeRaw',
      label: 'YouTube Raw',
      handle: '@fyeniksraw',
      icon: 'youtube',
      showOnHome: false,
    },
    {
      key: 'tiktok',
      label: 'TikTok',
      handle: '@fyeniks_',
      icon: 'tiktok',
      showOnHome: true,
    },
    {
      key: 'ytjobs',
      label: 'YT Jobs',
      handle: '@Fyeniks',
      icon: 'briefcase',
      showOnHome: false,
    },
    {
      key: 'youtubeClips',
      label: 'YouTube Clips',
      handle: '@fyeniksclips',
      icon: 'youtube',
      showOnHome: false,
    },
    {
      key: 'instagram',
      label: 'Instagram',
      handle: '@fyeniks_',
      icon: 'instagram',
      showOnHome: true,
    },
    {
      key: 'email',
      label: 'Email',
      handle: 'fyeniksparty@gmail.com',
      icon: 'mail',
      showOnHome: false,
      showOnLinks: false,
    },
  ],

  nav: [
    {
      label: 'Links',
      href: 'links.html',
    },
    {
      label: 'Portfolio',
      href: 'index.html#work',
    },
    {
      label: 'Commission',
      href: 'commission.html',
    },
    {
      label: 'T.O.S.',
      href: 'tos.html',
    },
  ],

  services: [
    {
      name: 'Short-form Clips',
      status: 'open',
      showOnHub: true,
      showOnCommission: true,
    },
    {
      name: 'YouTube Videos',
      status: 'open',
      showOnHub: true,
      showOnCommission: true,
    },
    {
      name: 'VOD Scrubbing',
      status: 'selective',
      showOnHub: true,
      showOnCommission: true,
    },
    {
      name: 'Thumbnails',
      status: 'selective',
      showOnHub: true,
      showOnCommission: true,
    },
  ],

  contactForm: {
    // Static GitHub Pages website: this provider needs a one-time email verification.
    // No third-party submission: customer copies their request or opens email.
    delivery: {
      provider: 'mailto',
      recipient: 'fyeniksparty@gmail.com',
    },
    briefs: {
      shorts: 'Share your footage, target length, platform and preferred editing style.',
      'long-form': 'Include a link to your footage, its length, the target video length and your preferred editing style.',
      'vod-scrubbing': 'Share the VOD links, total runtime, what moments to look for and any parts to skip.',
      thumbnails: 'Include the number of thumbnails, video title, topic, text and any images or logos to use.',
      custom: 'Describe what you’d like me to make, where you’ll use it and any specific requirements.',
    },
    packageBriefs: {
      'Scripted Edit': 'Share your script or voice-over, visuals, target length and platform.',
      'Scripted Video Edit': 'Share your script or voice-over, footage, target length and preferred editing style.',
      Timestamps: 'Share the VOD links and total runtime. Tell me which moments to timestamp and what to skip.',
      'Edit Preparation': 'Share the VOD links, total runtime, which moments to cut out as clips and how you’d like them organized.',
    },
    extraBriefs: {
      thumbnails: 'For the thumbnail, include the title, text and any images or logos to use.',
      'vod-scrubbing': 'For the VOD, include the link, runtime and moments to look for.',
    },
    styleReferences: 'You can also include a reference link for the style you want.',
  },
  portfolio: {
    favouriteId: 'gJzHNLKnA34', // YouTube ID or "" to hide Favourite
    sections: [
      {
        id: 'shorts',
        commissionService: 'shorts',
        showOnPortfolio: true,
        label: 'Shorts',
        title: 'Short-form Clips',
        kicker: 'SHORT-FORM',
        intro: 'Fast-paced creator edits made for Shorts, TikTok and Reels.',
        mediaStyle: 'wide',
        showYtJobs: true,
      },
      {
        id: 'long-form',
        commissionService: 'long-form',
        showOnPortfolio: false,
        label: 'Long-form',
        title: 'Long-form Videos',
        kicker: 'LONG-FORM',
        intro: 'Longer creator-focused edits, highlights and YouTube videos.',
        mediaStyle: 'wide',
        showYtJobs: true,
      },
      {
        id: 'thumbnails',
        commissionService: 'thumbnails',
        showOnPortfolio: true,
        label: 'Thumbnails',
        title: 'Thumbnails',
        kicker: 'THUMBNAIL DESIGN',
        intro: 'A closer look at thumbnail design and visual work.',
        mediaStyle: 'thumbnail',
        showYtJobs: true,
      },
      {
        id: 'other-projects',
        showOnPortfolio: false,
        label: 'Other Projects',
        title: 'My Other Projects',
        kicker: 'SIDE PROJECTS',
        intro:
          'Creative experiments, visual work and side projects outside my main editing and thumbnail work.',
        mediaStyle: 'other',
        showYtJobs: false,
        emptyText: 'More side projects will appear here as I make them.',
      },
    ],

    items: [
      {
        showOnPortfolio: true,
        section: 'shorts',
        thumbnailByFyeniks: true,
        creator: '@Ironmouse',
        creatorUrl: 'https://x.com/Ironmouse',
        twitchUrl: 'https://www.twitch.tv/ironmouse',
        projectType: 'fan',
        title: 'I Know I Have BAD LUCK 🍀',
        youtubeId: 'DFHuRlXLaPs',
        mediaType: 'youtube',
        youtubeFormat: 'short',
        commissioned: false,
      },
      {
        showOnPortfolio: true,
        section: 'shorts',
        thumbnailByFyeniks: true,
        creator: '@CottontailVA',
        creatorUrl: 'https://x.com/CottontailVA',
        twitchUrl: 'https://www.twitch.tv/cottontailva',
        projectType: 'fan',
        title: 'Cotton is DESPERATE for LOVE 💜',
        youtubeId: 'lB8tuS5cFaQ',
        mediaType: 'youtube',
        youtubeFormat: 'short',
        commissioned: false,
      },
      {
        showOnPortfolio: true,
        section: 'shorts',
        thumbnailByFyeniks: true,
        creator: '@MegalodonVT',
        creatorUrl: 'https://x.com/MegalodonVT',
        twitchUrl: 'https://www.twitch.tv/megalodonvt',
        projectType: 'fan',
        title: 'Are VTubers STILL Doing THIS in 2026?! 🥰',
        youtubeId: '1Lwi1OYc9zw',
        mediaType: 'youtube',
        youtubeFormat: 'short',
        commissioned: false,
      },
      {
        showOnPortfolio: true,
        section: 'shorts',
        thumbnailByFyeniks: true,
        creator: '@Kumi',
        creatorUrl: 'https://x.com/KumiVT',
        twitchUrl: 'https://www.twitch.tv/kumi',
        projectType: 'fan',
        title: 'How Many GALLONS of Milk Do You Have? 🐄',
        youtubeId: 'DBS6RcSgC_w',
        mediaType: 'youtube',
        youtubeFormat: 'short',
        commissioned: false,
      },
      {
        showOnPortfolio: true,
        section: 'shorts',
        thumbnailByFyeniks: true,
        creator: '@LucyPyre',
        creatorUrl: 'https://x.com/LucyPyre_',
        twitchUrl: 'https://www.twitch.tv/lucypyre',
        projectType: 'fan',
        title: 'Very STUBBORN Squirrel 🐿️',
        youtubeId: 'fCMFE8jqog0',
        mediaType: 'youtube',
        youtubeFormat: 'short',
        commissioned: false,
      },
      {
        showOnPortfolio: true,
        section: 'shorts',
        thumbnailByFyeniks: true,
        creator: '@Shylily',
        creatorUrl: 'https://x.com/shylilytwitch',
        twitchUrl: 'https://www.twitch.tv/shylily',
        projectType: 'fan',
        title: 'Why Is Everyone CHEATING Now?! 💔',
        youtubeId: 'dHzPiziFjLo',
        mediaType: 'youtube',
        youtubeFormat: 'short',
        commissioned: false,
      },
      {
        showOnPortfolio: true,
        section: 'shorts',
        thumbnailByFyeniks: true,
        creator: '@Chibidoki',
        creatorUrl: 'https://x.com/chibidoki',
        twitchUrl: 'https://www.twitch.tv/chibidoki',
        projectType: 'fan',
        title: 'WORST Gnomes Ever... 💀',
        youtubeId: 'gJzHNLKnA34',
        mediaType: 'youtube',
        youtubeFormat: 'short',
        commissioned: false,
      },
      {
        showOnPortfolio: true,
        section: 'shorts',
        thumbnailByFyeniks: true,
        creator: '@Squchan',
        creatorUrl: 'https://x.com/SquChanVT',
        twitchUrl: 'https://www.twitch.tv/squchan',
        projectType: 'fan',
        title: 'Squ Has the WORST Food Taste Ever 🍟',
        youtubeId: 'PC4Z4J9eq2A',
        mediaType: 'youtube',
        youtubeFormat: 'short',
        commissioned: false,
      },
      {
        showOnPortfolio: true,
        section: 'shorts',
        thumbnailByFyeniks: true,
        creator: '@Deme',
        creatorUrl: 'https://x.com/demenishki',
        twitchUrl: 'https://www.twitch.tv/deme',
        projectType: 'fan',
        title: 'Deme is the worst driver 💥',
        youtubeId: 'jsgozkXJRDg',
        mediaType: 'youtube',
        youtubeFormat: 'short',
        commissioned: false,
      },
      {
        section: 'long-form',
        showOnPortfolio: false,
        creator: '',
        title: '',
        youtubeId: '',
        mediaType: 'youtube',
        youtubeFormat: 'video',
        commissioned: true,
      },
      {
        section: 'thumbnails',
        showOnPortfolio: false,
        creator: '',
        title: '',
        youtubeId: '',
        mediaType: 'youtube-thumbnail',
        youtubeFormat: 'video',
        commissioned: true,
      },
      // Reserved slot for compatibility with exported editor data.
      { showOnPortfolio: false, section: 'other-projects', title: '' },
      {
        section: 'other-projects',
        showOnPortfolio: false,
        creator: '',
        creatorUrl: '',
        title: '',
        mediaType: 'youtube',
        youtubeId: '',
        youtubeFormat: 'video',
        projectType: 'concept',
        work: ['MOTION DESIGN'],
      },
    ],
  },

  commission: {
    processingFee: '5% processing fee',
    processingFeeNote: 'Added to the final invoice to help cover payment and currency conversion costs.',
    feeNotes: {
      'Rush Fee': 'For a faster turnaround, message me first to confirm availability and a delivery date.',
      Complexity:
        'For requests that need extra work beyond the standard package. I’ll confirm the amount before payment.',
      'Privacy Fee':
        'Your work stays out of my portfolio. No public credit or tag is required, and I won’t share the material with third parties during production.',
    },
    turnaroundNote: 'Delivery times are estimates. I’ll confirm the schedule before you place an order.',

    approxCurrency: {
      eurPerPln: 0.23,
      usdPerPln: 0.2653,
      asOf: '2026-09-21',
    },

    fees: [
      {
        label: 'Complexity',
        value: 'Up to 500PLN',
      },
      {
        label: 'Privacy Fee',
        value: '25%',
      },
      { label: 'Rush Fee', value: '35%' },
    ],

    sections: [
      {
        id: 'shorts',
        label: 'Shorts',
        serviceName: 'Short-form Clips',
        kicker: 'SHORT-FORM',
        title: 'Short-form Clips',
        intro: 'Send me a clip or a timestamp. If you’ve recorded a voice-over, choose Scripted Edit.',
        fees: [
          {
            label: 'Complexity',
            value: 'Up to 30 PLN',
          },
          {
            label: 'Privacy Fee',
            value: '25%',
          },
          { label: 'Rush Fee', value: '35%' },
        ],
        tiers: [
          {
            name: 'Dynamic Edit',
            enabled: true,
            accent: 'dynamic',
            price: '45 PLN',
            turnaround: 'Up to 48 hours',
            estimatedTurnaround: true,
            summary:
              'I trim the pauses, time captions to your voice and use zooms to draw attention to reactions.',
            features: [
              'Tight cuts to keep things moving',
              'Readable captions and on-screen highlights',
              'Zooms and emphasis on the best moments',
              'Sound effects and audio polish',
            ],
            sendMe: [
              'Footage or a VOD link with useful timestamps',
              'Emotes, logos or other channel assets',
              'The length you’re aiming for',
              'Style references, notes and preferred deadline',
            ],
          },
          {
            name: 'Scripted Edit',
            enabled: true,
            accent: 'scripted',
            price: '60 PLN',
            turnaround: 'Up to 48 hours',
            estimatedTurnaround: true,
            summary:
              'Have a voice-over ready? I’ll build a short around it with visuals that follow your script.',
            features: [
              'Visuals edited to your voice-over',
              'Readable captions and on-screen highlights',
              'Zooms and emphasis on the best moments',
              'B-roll and assets you provide',
              'Sound effects and audio polish',
            ],
            sendMe: [
              'Footage and, optionally, separate recorded layers / tracks',
              'Voice-over script',
              'Emotes, logos or other channel assets',
              'The length you’re aiming for',
              'Style references, notes and preferred deadline',
            ],
          },
        ],
        packLabel: 'Shorts packs',
        packs: [
          {
            name: 'Shorts 5-Pack',
            count: '5 SHORTS',
            quantity: 5,
            discount: 0.1,
            discountLabel: '−10%',
            note: 'Order five Shorts together and save 10%. Mix Dynamic and Scripted edits if you like.',
          },
          {
            name: 'Shorts 15-Pack',
            count: '15 SHORTS',
            quantity: 15,
            discount: 0.15,
            discountLabel: '−15%',
            note: 'Planning more content? Order 15 Shorts together and save 15%. You can mix eligible edit types.',
            featured: true,
          },
        ],
      },
      {
        id: 'long-form',
        label: 'Long-form',
        serviceName: 'YouTube Videos',
        kicker: 'LONG-FORM',
        title: 'YouTube Videos',
        intro:
          'I edit gameplay, stream highlights and scripted videos. Pick the option closest to your footage.',
        fees: [
          {
            label: 'Complexity',
            value: 'Up to 100 PLN',
          },
          {
            label: 'Privacy Fee',
            value: '25%',
          },
          { label: 'Rush Fee', value: '35%' },
        ],
        tiers: [
          {
            name: 'Gaming Edit',
            enabled: true,
            accent: 'gaming',
            price: '170 PLN',
            turnaround: 'Up to 4 days',
            estimatedTurnaround: true,
            summary: 'I cut the downtime between plays and keep the setup for each joke or reaction.',
            features: [
              'Trimmed footage with smoother pacing',
              'Highlights and funny moments',
              'Captions, reactions and on-screen graphics',
              'Sound effects and audio polish',
            ],
            sendMe: [
              'Footage or a VOD link with useful timestamps',
              'Emotes, logos or other channel assets',
              'The length you’re aiming for',
              'Style references, notes and preferred deadline',
            ],
          },
          {
            name: 'Stream Edit',
            enabled: true,
            accent: 'stream',
            price: '200 PLN',
            turnaround: 'Up to 4 days',
            estimatedTurnaround: true,
            summary: 'For chatting streams, reactions and funny conversations that deserve their own video.',
            features: [
              'Cuts that keep conversations flowing',
              'Long pauses and dead air trimmed out',
              'Captions, reactions and on-screen graphics',
              'Sound effects and audio polish',
            ],
            sendMe: [
              'Footage or a VOD link with useful timestamps',
              'Emotes, logos or other channel assets',
              'The length you’re aiming for',
              'Style references, notes and preferred deadline',
            ],
          },
          {
            name: 'Scripted Video Edit',
            enabled: true,
            accent: 'scripted-video',
            price: '250 PLN',
            turnaround: 'Up to 7 days',
            estimatedTurnaround: true,
            summary: 'You bring the script or voice-over. I’ll put the story together with fitting visuals.',
            features: [
              'Editing paced around your narration',
              'B-roll and assets you provide',
              'Captions, reactions and on-screen graphics',
              'Sound effects and audio polish',
            ],
            sendMe: [
              'Footage and, optionally, separate recorded layers / tracks',
              'Video script',
              'Emotes, logos or other channel assets',
              'The length you’re aiming for',
              'Style references, notes and preferred deadline',
            ],
          },
        ],
        packLabel: 'Video packs',
        packs: [
          {
            name: 'Video 3-Pack',
            count: '3 VIDEOS',
            quantity: 3,
            discount: 0.1,
            discountLabel: '−10%',
            note: 'Order three YouTube edits together and save 10%. Eligible edit types can be mixed.',
          },
          {
            name: 'Video 9-Pack',
            count: '9 VIDEOS',
            quantity: 9,
            discount: 0.15,
            discountLabel: '−15%',
            note: 'Making a series? Nine YouTube edits in one order get 15% off. Mix eligible edit types.',
            featured: true,
          },
        ],
      },
      {
        id: 'vod-scrubbing',
        label: 'VOD Scrubbing',
        serviceName: 'VOD Scrubbing',
        kicker: 'VOD REVIEW',
        title: 'VOD Scrubbing',
        intro: 'Send me the full stream. I can give you a list of timestamps or cut the clips for you.',
        fees: [
          {
            label: 'Complexity',
            value: 'Up to 10 PLN / h',
            note: 'Additional work beyond standard VOD review, up to 10 PLN per hour. Confirmed before payment.',
          },
          { label: 'Privacy Fee', value: '25%' },
          { label: 'Rush Fee', value: '35%' },
        ],
        tiers: [
          {
            name: 'Timestamps',
            enabled: true,
            price: '25 PLN / h',
            turnaround: 'Up to 2 days',
            accent: 'timestamps',
            summary:
              'I watch your VOD and mark the moments worth keeping. Priced per hour of footage reviewed.',
            features: [
              'Full review of the provided footage',
              'Timestamps you can jump straight to',
              'Labels for each highlight',
              'Quick notes for context',
            ],
            sendMe: [
              'Twitch / YouTube VOD link or footage',
              'The kind of moments I should look for',
              'Anything you want me to skip',
              'Your preferred deadline',
            ],
          },
          {
            name: 'Edit Preparation',
            enabled: true,
            price: '35 PLN / h',
            turnaround: 'Up to 2 days',
            accent: 'edit-prep',
            summary: 'I find and cut out the best moments so you can get straight to editing.',
            features: [
              'Full review of the provided footage',
              'Selected highlights cut from the VOD',
              'Separate clips ready for editing',
              'Files named and organized',
            ],
            sendMe: [
              'Twitch / YouTube VOD link or footage',
              'The kind of moments I should look for',
              'Anything you want me to skip',
              'Your preferred deadline',
            ],
          },
        ],
        packs: [
          {
            name: 'VOD + Editing',
            count: 'HOURLY DISCOUNT',
            discount: 0.15,
            note: 'Select VOD Scrubbing under Optional extras for Edit Preparation on a Shorts or YouTube edit. Standalone VOD services are full price.',
          },
        ],
      },
      {
        id: 'thumbnails',
        label: 'Thumbnails',
        serviceName: 'Thumbnails',
        kicker: 'THUMBNAIL DESIGN',
        title: 'Thumbnail Design',
        intro:
          'I take on select thumbnail projects for YouTube videos and Shorts. Order one on its own or save 15% on the thumbnail when I edit the same video.',
        fees: [
          {
            label: 'Complexity',
            value: 'Up to 50 PLN',
          },
          {
            label: 'Privacy Fee',
            value: '25%',
          },
          { label: 'Rush Fee', value: '35%' },
        ],
        addOns: [
          {
            label: 'Similar Version',
            value: '+50%',
            accent: 'thumb-similar',
            note: 'Get a second version with small changes, so you can compare two thumbnails on YouTube.',
          },
        ],
        tiers: [
          {
            name: 'Simple Thumbnail',
            enabled: true,
            price: '30 PLN',
            turnaround: 'Up to 1 day',
            estimatedTurnaround: true,
            accent: 'thumb-clean',
            summary: 'A clean thumbnail that makes the main idea easy to spot at a glance.',
            features: ['Simple composition', 'Text and graphic treatment', 'Final 16:9 export'],
            sendMe: [
              'Video title or main idea',
              'Screenshots, renders or character assets',
              'Your style, colors or example thumbnails',
              'Text to include and any specific requests',
            ],
          },
          {
            name: 'Simple Shorts Thumbnail',
            enabled: true,
            price: '15 PLN',
            turnaround: 'Up to 1 day',
            estimatedTurnaround: true,
            accent: 'thumb-shorts-clean',
            summary: 'A simple vertical thumbnail made to read clearly on a phone.',
            features: ['Simple composition', 'Text and graphic treatment', 'Final 9:16 export'],
            sendMe: [
              'Video title or main idea',
              'Screenshots, renders or character assets',
              'Your style, colors or example thumbnails',
              'Text to include and any specific requests',
            ],
          },
          {
            name: 'Complex Thumbnail',
            enabled: window.CUSTOM_THUMBNAILS,
            price: '100 PLN',
            turnaround: 'Up to 4 days',
            estimatedTurnaround: true,
            accent: 'thumb-custom',
            summary:
              'I draw a custom illustration by hand for your video and build the 16:9 thumbnail around it.',
            features: [
              'Hand-drawn illustration',
              'Lighting / color matching',
              'Effects and graphic elements',
              'Detailed 16:9 final export',
            ],
            sendMe: [
              'Video title or main idea',
              'Screenshots, renders or character assets',
              'Your style, colors or example thumbnails',
              'Text to include and any specific requests',
            ],
          },
          {
            name: 'Complex Shorts Thumbnail',
            enabled: window.CUSTOM_THUMBNAILS,
            price: '70 PLN',
            turnaround: 'Up to 3 days',
            estimatedTurnaround: true,
            accent: 'thumb-shorts-custom',
            summary:
              'I draw a custom illustration by hand for your Short and frame it vertically in 9:16 for mobile viewing.',
            features: [
              'Hand-drawn illustration',
              'Mobile-first graphic treatment',
              'Effects and visual callouts',
              'Shorts-ready final export',
            ],
            sendMe: [
              'Video title or main idea',
              'Screenshots, renders or character assets',
              'Your style, colors or example thumbnails',
              'Text to include and any specific requests',
            ],
          },
        ],
        packs: [
          {
            name: 'Editing + Thumbnail',
            count: 'THUMBNAIL DISCOUNT',
            quantity: 1,
            discount: 0.15,
            discountLabel: '−15%',
            note: 'Discount on the thumbnail when ordered with a video/short edit.',
            featured: true,
          },
        ],
      },
    ],
  },

  tos: [
    {
      title: 'General agreement',
      text: 'By requesting or booking a commission, you agree to these terms. I may decline a project.\n\nBefore you pay, we’ll agree on',
      checklist: [
        'The service and editing style',
        'The footage and other files I’ll need',
        'The final price, including extras and fees',
        'The expected delivery date',
      ],
    },
    {
      title: 'Payment schedule',
      paymentSchedule: true,
      text: 'I’ll send a Stripe link once we agree on the price. The schedule below uses your total in PLN, including the 5% processing fee.',
      stages: [
        ['Up to 100 PLN', '100% upfront'],
        ['100.01 to 500 PLN', '50% upfront · 50% before final delivery'],
        ['Over 500 PLN', '40% upfront · 30% after the first preview · 30% before final delivery'],
        ['Ongoing work', 'Weekly or monthly, by agreement'],
      ],
      note: 'Your first payment confirms the booking and starts the delivery timeline.',
    },
    {
      title: 'AI policy',
      text: 'I edit the videos and design the thumbnails myself. I don’t use AI unless we agree otherwise in advance.',
    },
    {
      title: 'What to send',
      text: 'Send your footage or VOD links, timestamps, references and any text or branding I’ll need. I’ll let you know if anything else is missing before I start. Only send materials you have permission to use.',
    },
    {
      title: 'VOD scrubbing',
      text: 'With Timestamps, you get a list of moments to revisit. With Edit Preparation, I also cut and organize the clips for editing.\n\nI charge by the hour of footage reviewed. If a partial hour exceeds 15 minutes, it counts as a full hour.',
    },
    {
      title: 'Cancellations',
      text: 'If the project is 50% complete or less, I may accept a cancellation and offer a refund of up to 50% of the agreed price. Once I’ve completed more than half, you can no longer cancel. If I cancel, I may issue a full refund depending on the work completed.',
    },
    {
      title: 'Delivery dates',
      text: 'Tell me about any fixed deadline before you pay. The dates on the Commissions page are estimates. I’ll confirm your timeline based on my workload, the footage and the complexity of the edit. I’ll let you know as soon as possible if anything changes.',
    },
    {
      title: 'Revisions',
      text: 'You can request changes within the original brief. I decide which revisions to include as part of the edit. A new direction, extra footage or additional work may change the price or timeline. Changes after delivery may need a separate quote.',
    },
    {
      title: 'Packs & discounts',
      text: 'Add a thumbnail or VOD Scrubbing to a specific Short or YouTube edit to save 15% on that extra. Standalone orders are full price.\n\nPacks follow the quantities and conditions on the Commissions page. You can mix edit types where indicated. We’ll agree on any other discount in advance.',
    },
    {
      title: 'Asset licenses',
      text: 'You’re responsible for the rights to footage, music, artwork, fonts and other files you supply. If an asset requires a license or platform access, send the details and permissions before I start.',
    },
    {
      title: 'Usage & privacy',
      text: 'Unless we agree otherwise, you can publish the finished work on social media and use it for personal or commercial projects. You can’t resell it as a standalone product or claim you created it.\n\nI may share it in my portfolio or on social media unless we agree on the Privacy Fee or another confidentiality arrangement.',
    },
    {
      title: 'Final files',
      text: 'I usually deliver through Google Drive. Download and back up your files within 48 hours of delivery. That’s how long they normally stay available unless we agree otherwise.',
    },
  ],

  pages: {
    links: {
      title: 'All My Links',
      kicker: 'FYENIKS · LINKS',
      intro: 'Everything in one place.',
    },
    portfolio: {
      title: 'Edits worth watching.',
      kicker: 'FYENIKS · PORTFOLIO',
      intro: 'Choose a project and press play to watch my editing style.',
    },
    commission: {
      title: 'Commissions & Pricing',
      kicker: 'FYENIKS · COMMISSIONS',
      intro:
        'Prices are per edit unless noted. If you have a reference video, send it along so I can quote your project.',
    },
    tos: {
      title: 'Terms of Service',
      kicker: 'FYENIKS · T.O.S.',
      intro: 'Here’s how we’ll work together, from your first message to the final download.',
    },
    contact: {
      title: 'Get in Touch',
      kicker: 'FYENIKS · CONTACT',
      intro: 'For bundles or follow-up work, message me directly on Discord or X.',
    },
  },
};

// DANE FILMÓW Z YOUTUBE
window.VIDEO_DATA = {
  DFHuRlXLaPs: {
    views: 2,
    duration: 24,
    date: '2026-12-16',
    thumbnail: 'assets/thumbs/DFHuRlXLaPs.jpg',
  },
  lB8tuS5cFaQ: {
    views: 6,
    duration: 46,
    date: '2026-12-16',
    thumbnail: 'assets/thumbs/lB8tuS5cFaQ.jpg',
  },
  '1Lwi1OYc9zw': {
    views: 4,
    duration: 32,
    date: '2026-12-16',
    thumbnail: 'assets/thumbs/1Lwi1OYc9zw.jpg',
  },
  DBS6RcSgC_w: {
    views: 3,
    duration: 24,
    date: '2026-12-16',
    thumbnail: 'assets/thumbs/DBS6RcSgC_w.jpg',
  },
  fCMFE8jqog0: {
    views: 2,
    duration: 19,
    date: '2026-12-16',
    thumbnail: 'assets/thumbs/fCMFE8jqog0.jpg',
  },
  dHzPiziFjLo: {
    views: 2,
    duration: 24,
    date: '2026-12-16',
    thumbnail: 'assets/thumbs/dHzPiziFjLo.jpg',
  },
  gJzHNLKnA34: {
    views: 4,
    duration: 19,
    date: '2026-12-16',
    thumbnail: 'assets/thumbs/gJzHNLKnA34.jpg',
  },
  PC4Z4J9eq2A: {
    views: 4,
    duration: 31,
    date: '2026-12-16',
    thumbnail: 'assets/thumbs/PC4Z4J9eq2A.jpg',
  },
  jsgozkXJRDg: {
    views: 2,
    duration: 24,
    date: '2026-12-16',
    thumbnail: 'assets/thumbs/jsgozkXJRDg.jpg',
  },
};

window.SITE.portfolio.originalCount = window.SITE.portfolio.items.length;
(() => {
  const portfolio = window.SITE.portfolio;
  function parse(input, existing = []) {
    const used = new Set(existing.map((i) => i.youtubeId).filter(Boolean));
    const projects = [],
      errors = [];
    input.split(/\r?\n/).forEach((raw, n) => {
      const line = raw.trim();
      if (!line || line.startsWith('#')) return;
      const fail = (reason) => errors.push('Line ' + (n + 1) + ' · ' + reason);
      const [head, title = '', creator = ''] = line.split('|').map((s) => s.trim());
      const [link, flag, ...opts] = head.split(/\s+/);
      if (!/^(?:tt?|n)$/i.test(flag || '')) return fail('Use t (Simple), tt (Custom) or n after the link.');
      let url;
      try {
        url = new URL(/^https?:\/\//i.test(link) ? link : 'https://' + link);
      } catch {
        return fail('Invalid YouTube link.');
      }
      const host = url.hostname.replace(/^(www|m|music)\./, '');
      const [path, key] = url.pathname.slice(1).split('/');
      const id =
        host === 'youtu.be'
          ? path
          : ['youtube.com', 'youtube-nocookie.com'].includes(host)
            ? path === 'watch'
              ? url.searchParams.get('v')
              : ['shorts', 'embed', 'live'].includes(path)
                ? key
                : ''
            : '';
      if (!/^[\w-]{11}$/.test(id || '')) return fail('Invalid YouTube link.');
      if (used.has(id)) return fail('Already in portfolio.');
      const reserved = /^(shorts?|video|com|commission|fan|concept|none)$/i;
      const login = opts.length && !reserved.test(opts[0]) ? opts.shift().replace(/^@/, '') : null;
      if (login !== null && !/^[a-z0-9_]{1,25}$/i.test(login)) return fail('Invalid Twitch username.');
      const author = login ? '@' + login : creator;
      let short = path === 'shorts',
        type = 'none';
      for (const token of opts.map((s) => s.toLowerCase())) {
        if (['short', 'shorts', 'video'].includes(token)) short = token !== 'video';
        else if (token === 'com') type = 'commission';
        else if (['commission', 'fan', 'concept', 'none'].includes(token)) type = token;
        else return fail('Unknown option. Put | before the title.');
      }
      used.add(id);
      projects.push({
        youtubeId: id,
        thumbnailByFyeniks: flag.toLowerCase() !== 'n',
        thumbnailStyle: flag.toLowerCase() === 'tt' ? 'Custom' : flag.toLowerCase() === 't' ? 'Simple' : '',
        section: short ? 'shorts' : 'long-form',
        youtubeFormat: short ? 'short' : 'video',
        mediaType: 'youtube',
        showOnPortfolio: true,
        projectType: type,
        commissioned: type === 'commission',
        title: title || (short ? 'YouTube Short' : 'YouTube video'),
        creator: author || 'YouTube',
        twitchUrl: login ? 'https://www.twitch.tv/' + login.toLowerCase() : '',
        quickTitle: !title,
        quickCreator: !author,
      });
    });
    return { projects, errors };
  }
  async function enrich(item) {
    if (!item.quickTitle && !item.quickCreator) return false;
    try {
      const url =
        'https://www.youtube.com/oembed?format=json&url=' +
        encodeURIComponent('https://www.youtube.com/watch?v=' + item.youtubeId);
      const response = await fetch(url, { credentials: 'omit', signal: AbortSignal.timeout(4500) });
      if (!response.ok) return false;
      const data = await response.json();
      if (item.quickTitle && data.title) {
        item.title = String(data.title).slice(0, 250);
        item.quickTitle = false;
      }
      if (item.quickCreator && data.author_name) {
        item.creator = String(data.author_name).slice(0, 120);
        item.quickCreator = false;
      }
      return true;
    } catch {
      return false;
    }
  }
  window.FYQuick = { parse, enrich };
  const result = parse(window.QUICK_ADD, portfolio.items);
  for (const item of result.projects) portfolio.items.push({ ...item, quickId: item.youtubeId });
  for (const warning of result.errors) console.warn('Quick Add:', warning);
})();

// Materiały demonstracyjne są niezależne od prawdziwych wpisów i Quick Add.
if (window.SHOW_DEMOS && document.body?.dataset.page === 'work') {
  window.REVIEWS.push(
    {
      demo: true,
      nick: 'MochiLoop',
      stars: 5,
      text: 'I sent a four-hour VOD and got three Shorts back. You even caught the joke in chat!',
    },
    {
      demo: true,
      nick: 'NovaNaps',
      stars: 5,
      text: 'The subtitles match my delivery perfectly. That tiny pause before the scream got me.',
    },
    {
      demo: true,
      nick: 'PixelPuff',
      stars: 4,
      text: 'The thumbnail reads so well on mobile. We tried two versions and the second one nailed it.',
    },
    {
      demo: true,
      nick: 'KoiByte',
      stars: 5,
      text: 'My highlight video still feels like my stream. All the chaos, none of the waiting.',
    }
  );
  const samples = [
    ['Solar Rush', 'shorts', 'commission', 'Simple', 1260],
    ['Prism Road', 'shorts', 'commission', 'Custom', 821],
    ['Lunar Drift', 'shorts', 'commission', null, 354],
    ['Night Drive', 'long-form', 'fan', null, 17482],
    ['After Hours', 'long-form', 'fan', null, 2040],
    ['Soft Reset', 'long-form', 'fan', 'Custom', 980],
    ['City Lights', 'long-form', 'commission', 'Simple', 24015],
    ['Violet Sky', 'long-form', 'commission', null, 1234],
    ['Final Lap', 'long-form', 'commission', 'Simple', 756],
  ];
  window.DEMO_PROJECTS = samples.map(([title, section, projectType, thumbnailStyle, views], index) => {
    const file = 'demo/clip-' + String(index + 1).padStart(2, '0');
    return {
      title,
      section,
      projectType,
      thumbnailStyle,
      views,
      creator: '@Fyeniks',
      commissioned: projectType === 'commission',
      demo: true,
      thumbnailByFyeniks: Boolean(thumbnailStyle),
      videoSrc: file + '.mp4',
      image: file + '.jpg',
      duration: 6,
    };
  });
}
