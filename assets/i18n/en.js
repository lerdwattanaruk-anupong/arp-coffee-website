/* ARP COFFEE - English strings for the JavaScript-rendered parts of the site.
   Loaded before /script.js and /catering/catering.js on /en/ pages only.
   Lead-sheet values (option value="") stay Thai on purpose so the sheet keeps one format;
   leads from these pages are tagged "[en]" in the message field. */
window.ARP_I18N = {
    lang: 'en',
    t: {
        'branch.detail': 'View branch details',
        'branch.navAria': 'Navigate to {name} with Google Maps',
        'branch.nav': 'Directions',
        'branch.ask': 'Ask for details',
        'gallery.photo': 'photo {n}',
        'opt.starter': 'STARTER package - 190,000 baht',
        'opt.m': 'SIZE M package - 435,000 baht',
        'opt.l': 'SIZE L package - 650,000 baht',
        'opt.unsure': "Not sure yet, I'd like advice",
        'form.incomplete': 'Please fill in all fields',
        'form.sending': 'Sending…',
        'form.ok': 'Details sent!',
        'form.fail': 'Could not send. Please try again',
        'catering.incomplete': 'Please fill in your name, phone number and event location',
        'catering.ok': 'Details sent. The team has received your request',
        'catering.btnOk': 'Details sent',
        'catering.fail': 'Could not send the details. Please try again later'
    },
    /* keyed by branch slug in script.js (ARP_BRANCHES) */
    branches: {
        'sv-square-rama-9': {
            name: 'SV Square Rama 9',
            province: 'Bangkok',
            description: 'ARP COFFEE in the Rama 9 area, Bangkok.',
            contactLabel: 'Check latest information'
        },
        'phetchaburi-union-tower': {
            name: 'Phetchaburi Tat Mai Road (Union Tower)',
            province: 'Bangkok',
            description: 'ARP COFFEE near Union Tower, Phetchaburi Tat Mai Road, Bangkok.',
            contactLabel: 'Check latest information'
        },
        'victory-monument': {
            name: 'Victory Monument area',
            province: 'Bangkok',
            description: 'Service options in the Victory Monument area may vary by time of day. Please check before traveling or ordering.',
            contactLabel: 'Ask via LINE'
        },
        'sap-bun-chai-samut-prakan': {
            name: 'Soi Sap Bun Chai, Samut Prakan',
            province: 'Samut Prakan',
            description: 'ARP COFFEE branch on Soi Sap Bun Chai, Samut Prakan Province.',
            contactLabel: 'Check latest information'
        }
    },
    /* activity gallery titles (keys match data-gallery in index.html) */
    galleries: {
        rich26: 'Chi Chong Ruay Franchise Expo',
        rich: 'Chi Chong Ruay Business Show',
        dbd29: 'DBD Batch 29'
    }
};
