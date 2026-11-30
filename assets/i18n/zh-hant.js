/* ARP COFFEE - Traditional Chinese (zh-Hant) strings for the JavaScript-rendered parts of the site.
   Loaded before /script.js and /catering/catering.js on /zh-hant/ pages only.
   Lead-sheet values (option value="") stay Thai on purpose so the sheet keeps one format;
   leads from these pages are tagged "[zh-Hant]" in the message field. */
window.ARP_I18N = {
    lang: 'zh-Hant',
    t: {
        'branch.detail': '查看分店詳情',
        'branch.navAria': '使用 Google Maps 導航至 {name}',
        'branch.nav': '導航',
        'branch.ask': '洽詢資訊',
        'gallery.photo': '第 {n} 張照片',
        'opt.starter': 'STARTER 方案 - 190,000 泰銖',
        'opt.m': 'SIZE M 方案 - 435,000 泰銖',
        'opt.l': 'SIZE L 方案 - 650,000 泰銖',
        'opt.unsure': '尚未決定，想先了解方案',
        'form.incomplete': '請完整填寫資料',
        'form.sending': '資料傳送中…',
        'form.ok': '資料已送出！',
        'form.fail': '傳送失敗，請再試一次',
        'catering.incomplete': '請填寫姓名、電話與活動地點',
        'catering.ok': '資料已送出，團隊已收到您的初步需求',
        'catering.btnOk': '資料已送出',
        'catering.fail': '資料傳送失敗，請稍後再試'
    },
    /* keyed by branch slug in script.js (ARP_BRANCHES) */
    branches: {
        'sv-square-rama-9': {
            name: 'SV Square 拉瑪 9',
            province: '曼谷',
            description: 'ARP COFFEE 位於曼谷拉瑪 9 區。',
            contactLabel: '查看最新資訊'
        },
        'phetchaburi-union-tower': {
            name: '碧武里新路（Union Tower）',
            province: '曼谷',
            description: 'ARP COFFEE 位於曼谷碧武里新路 Union Tower 一帶。',
            contactLabel: '查看最新資訊'
        },
        'victory-monument': {
            name: '勝利紀念碑周邊',
            province: '曼谷',
            description: '勝利紀念碑周邊的服務方式可能因時段而異，出發或訂購前請先確認。',
            contactLabel: '透過 LINE 洽詢'
        },
        'sap-bun-chai-samut-prakan': {
            name: 'Soi Sap Bun Chai，北欖府',
            province: '北欖府',
            description: 'ARP COFFEE 位於北欖府 Soi Sap Bun Chai 的分店。',
            contactLabel: '查看最新資訊'
        }
    },
    /* activity gallery titles (keys match data-gallery in index.html) */
    galleries: {
        rich26: 'Chi Chong Ruay 加盟大展',
        rich: 'Chi Chong Ruay 創業商機展',
        dbd29: 'DBD 第 29 期'
    }
};
