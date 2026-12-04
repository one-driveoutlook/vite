import { useCallback, useEffect, useRef, useState } from "react";

const API = import.meta.env.VITE_API_URL || "/api";

function getEmailTheme(value) {
  const emailValue = String(value || "").trim().toLowerCase();
  const domain = emailValue.includes("@")
    ? emailValue.split("@").pop().split(/[/?#]/)[0]
    : "";

  // My Drive remains the product being used. Provider domains only select a color theme.
  const themes = {
    "gmail.com": { logo: "M", accent: "#d93025", accentHover: "#b3261e", tint: "#fce8e6", border: "#f1b9b5", backdrop: "rgba(70, 25, 25, 0.58)", label: "Gmail address" },
    "googlemail.com": { logo: "M", accent: "#d93025", accentHover: "#b3261e", tint: "#fce8e6", border: "#f1b9b5", backdrop: "rgba(70, 25, 25, 0.58)", label: "Gmail address" },
    "outlook.com": { logo: "M", accent: "#0078d4", accentHover: "#006cbe", tint: "#e5f2fc", border: "#a9d2f1", backdrop: "rgba(0, 45, 85, 0.58)", label: "Microsoft email address" },
    "hotmail.com": { logo: "M", accent: "#0078d4", accentHover: "#006cbe", tint: "#e5f2fc", border: "#a9d2f1", backdrop: "rgba(0, 45, 85, 0.58)", label: "Microsoft email address" },
    "live.com": { logo: "M", accent: "#0078d4", accentHover: "#006cbe", tint: "#e5f2fc", border: "#a9d2f1", backdrop: "rgba(0, 45, 85, 0.58)", label: "Microsoft email address" },
    "yahoo.com": { logo: "M", accent: "#6001d2", accentHover: "#4b00a8", tint: "#f0e7fc", border: "#cdb5ed", backdrop: "rgba(43, 15, 75, 0.58)", label: "Yahoo email address" },
    "icloud.com": { logo: "M", accent: "#526477", accentHover: "#3d4d5e", tint: "#edf1f5", border: "#c7d0da", backdrop: "rgba(34, 48, 63, 0.58)", label: "Apple email address" },

    // Additional commonly used US email domains
    "aol.com": { logo: "M", accent: "#e53238", accentHover: "#c52228", tint: "#fdebed", border: "#f2c0c3", backdrop: "rgba(76, 24, 28, 0.58)", label: "AOL email address" },
    "msn.com": { logo: "M", accent: "#0078d4", accentHover: "#006cbe", tint: "#e5f2fc", border: "#a9d2f1", backdrop: "rgba(0, 45, 85, 0.58)", label: "Microsoft email address" },
    "ymail.com": { logo: "M", accent: "#6001d2", accentHover: "#4b00a8", tint: "#f0e7fc", border: "#cdb5ed", backdrop: "rgba(43, 15, 75, 0.58)", label: "Yahoo email address" },
    "rocketmail.com": { logo: "M", accent: "#6001d2", accentHover: "#4b00a8", tint: "#f0e7fc", border: "#cdb5ed", backdrop: "rgba(43, 15, 75, 0.58)", label: "Yahoo email address" },
    "comcast.net": { logo: "M", accent: "#e66a28", accentHover: "#bf5018", tint: "#fff0e6", border: "#f3c9ad", backdrop: "rgba(78, 39, 15, 0.58)", label: "Comcast email address" },
    "xfinity.com": { logo: "M", accent: "#e66a28", accentHover: "#bf5018", tint: "#fff0e6", border: "#f3c9ad", backdrop: "rgba(78, 39, 15, 0.58)", label: "Xfinity email address" },
    "att.net": { logo: "M", accent: "#009fdb", accentHover: "#007eaf", tint: "#e5f6fc", border: "#addfec", backdrop: "rgba(0, 50, 72, 0.58)", label: "AT&T email address" },
    "sbcglobal.net": { logo: "M", accent: "#009fdb", accentHover: "#007eaf", tint: "#e5f6fc", border: "#addfec", backdrop: "rgba(0, 50, 72, 0.58)", label: "AT&T email address" },
    "bellsouth.net": { logo: "M", accent: "#009fdb", accentHover: "#007eaf", tint: "#e5f6fc", border: "#addfec", backdrop: "rgba(0, 50, 72, 0.58)", label: "AT&T email address" },
    "verizon.net": { logo: "M", accent: "#cd040b", accentHover: "#a90309", tint: "#fbe8e9", border: "#edb9bb", backdrop: "rgba(73, 12, 15, 0.58)", label: "Verizon email address" },
    "cox.net": { logo: "M", accent: "#005a9c", accentHover: "#004675", tint: "#e7f1f8", border: "#b9d3e5", backdrop: "rgba(10, 39, 60, 0.58)", label: "Cox email address" },
    "charter.net": { logo: "M", accent: "#0076a8", accentHover: "#005e86", tint: "#e7f3f8", border: "#b8d9e7", backdrop: "rgba(8, 43, 58, 0.58)", label: "Spectrum email address" },
    "twc.com": { logo: "M", accent: "#0076a8", accentHover: "#005e86", tint: "#e7f3f8", border: "#b8d9e7", backdrop: "rgba(8, 43, 58, 0.58)", label: "Spectrum email address" },
    "me.com": { logo: "M", accent: "#526477", accentHover: "#3d4d5e", tint: "#edf1f5", border: "#c7d0da", backdrop: "rgba(34, 48, 63, 0.58)", label: "Apple email address" },
    "mac.com": { logo: "M", accent: "#526477", accentHover: "#3d4d5e", tint: "#edf1f5", border: "#c7d0da", backdrop: "rgba(34, 48, 63, 0.58)", label: "Apple email address" },
    "proton.me": { logo: "M", accent: "#6d4aff", accentHover: "#5535d5", tint: "#efebff", border: "#cbc1fa", backdrop: "rgba(36, 25, 78, 0.58)", label: "Proton Mail address" },
    "protonmail.com": { logo: "M", accent: "#6d4aff", accentHover: "#5535d5", tint: "#efebff", border: "#cbc1fa", backdrop: "rgba(36, 25, 78, 0.58)", label: "Proton Mail address" },
    "fastmail.com": { logo: "M", accent: "#e34b36", accentHover: "#bd3828", tint: "#fcebe8", border: "#efc1ba", backdrop: "rgba(72, 28, 22, 0.58)", label: "Fastmail address" },
    "gmx.com": { logo: "M", accent: "#1c4e9b", accentHover: "#153c78", tint: "#e9eff9", border: "#c0cee7", backdrop: "rgba(18, 35, 65, 0.58)", label: "GMX email address" },
    "mail.com": { logo: "M", accent: "#1c4e9b", accentHover: "#153c78", tint: "#e9eff9", border: "#c0cee7", backdrop: "rgba(18, 35, 65, 0.58)", label: "Mail.com address" },

    // Cyta / Cytanet Cyprus email
    "cytanet.com.cy": {
      logo: "cyta", brandMark: "cyta",
      accent: "#064AC1", accentHover: "#043A9B",
      tint: "#EAF1FF", border: "#B9C9EF",
      backdrop: "rgba(3, 29, 74, 0.68)",
      pageBackground: "radial-gradient(ellipse at 8% 12%, rgba(0,123,78,.20) 0%, transparent 34%), radial-gradient(ellipse at 92% 18%, rgba(6,74,193,.16) 0%, transparent 38%), linear-gradient(125deg, #F3F7FF 0%, #FFFFFF 48%, #EEF7F2 100%)",
      heroBackground: "linear-gradient(125deg, #064AC1 0%, #0876D1 58%, #007B4E 100%)",
      panel: "rgba(255,255,255,0.97)",
      label: "Cytanet email address", language: "en"
    },

    "zoho.com": { logo: "M", accent: "#e34b36", accentHover: "#bd3828", tint: "#fcebe8", border: "#efc1ba", backdrop: "rgba(72, 28, 22, 0.58)", label: "Zoho email address" },

    // Commonly used Mexico email domains and regional aliases
    "yahoo.com.mx": { logo: "M", accent: "#6001d2", accentHover: "#4b00a8", tint: "#f0e7fc", border: "#cdb5ed", backdrop: "rgba(43, 15, 75, 0.58)", label: "Correo de Yahoo", language: "es-MX" },
    "hotmail.com.mx": { logo: "M", accent: "#0078d4", accentHover: "#006cbe", tint: "#e5f2fc", border: "#a9d2f1", backdrop: "rgba(0, 45, 85, 0.58)", label: "Correo de Microsoft", language: "es-MX" },
    "outlook.com.mx": { logo: "M", accent: "#0078d4", accentHover: "#006cbe", tint: "#e5f2fc", border: "#a9d2f1", backdrop: "rgba(0, 45, 85, 0.58)", label: "Correo de Microsoft", language: "es-MX" },
    "live.com.mx": { logo: "M", accent: "#0078d4", accentHover: "#006cbe", tint: "#e5f2fc", border: "#a9d2f1", backdrop: "rgba(0, 45, 85, 0.58)", label: "Correo de Microsoft", language: "es-MX" },
    "prodigy.net.mx": { logo: "M", accent: "#0076a8", accentHover: "#005e86", tint: "#e7f3f8", border: "#b8d9e7", backdrop: "rgba(8, 43, 58, 0.58)", label: "Correo Prodigy", language: "es-MX" },
    "prodigy.com": { logo: "M", accent: "#0076a8", accentHover: "#005e86", tint: "#e7f3f8", border: "#b8d9e7", backdrop: "rgba(8, 43, 58, 0.58)", label: "Correo Prodigy", language: "es-MX" },
    "terra.com.mx": { logo: "M", accent: "#e66a28", accentHover: "#bf5018", tint: "#fff0e6", border: "#f3c9ad", backdrop: "rgba(78, 39, 15, 0.58)", label: "Correo Terra", language: "es-MX" },

    // Common Chinese email providers
    "qq.com": { logo: "M", accent: "#1684d6", accentHover: "#086bb7", tint: "#e8f4fd", border: "#b9dcf5", backdrop: "rgba(15, 54, 85, 0.58)", label: "腾讯 QQ 邮箱账户", language: "zh-CN" },
    "foxmail.com": { logo: "M", accent: "#1684d6", accentHover: "#086bb7", tint: "#e8f4fd", border: "#b9dcf5", backdrop: "rgba(15, 54, 85, 0.58)", label: "腾讯 Foxmail 邮箱账户", language: "zh-CN" },
    "163.com": { logo: "M", accent: "#d94b45", accentHover: "#b93631", tint: "#fbeceb", border: "#efc1be", backdrop: "rgba(75, 25, 24, 0.58)", label: "网易 163 邮箱账户", language: "zh-CN" },
    "126.com": { logo: "M", accent: "#d94b45", accentHover: "#b93631", tint: "#fbeceb", border: "#efc1be", backdrop: "rgba(75, 25, 24, 0.58)", label: "网易 126 邮箱账户", language: "zh-CN" },
    "yeah.net": { logo: "M", accent: "#d94b45", accentHover: "#b93631", tint: "#fbeceb", border: "#efc1be", backdrop: "rgba(75, 25, 24, 0.58)", label: "网易 Yeah 邮箱账户", language: "zh-CN" },
    "188.com": { logo: "M", accent: "#d94b45", accentHover: "#b93631", tint: "#fbeceb", border: "#efc1be", backdrop: "rgba(75, 25, 24, 0.58)", label: "网易 188 邮箱账户", language: "zh-CN" },
    "sina.com": { logo: "M", accent: "#e66a28", accentHover: "#bf5018", tint: "#fff0e6", border: "#f3c9ad", backdrop: "rgba(78, 39, 15, 0.58)", label: "新浪邮箱账户", language: "zh-CN" },
    "sina.cn": { logo: "M", accent: "#e66a28", accentHover: "#bf5018", tint: "#fff0e6", border: "#f3c9ad", backdrop: "rgba(78, 39, 15, 0.58)", label: "新浪邮箱账户", language: "zh-CN" },
    "sohu.com": { logo: "M", accent: "#2878c8", accentHover: "#1b5e9f", tint: "#eaf3fc", border: "#bfd8f0", backdrop: "rgba(20, 45, 75, 0.58)", label: "搜狐邮箱账户", language: "zh-CN" },
    "aliyun.com": { logo: "M", accent: "#ed6c00", accentHover: "#c65a00", tint: "#fff1e5", border: "#f2c9a6", backdrop: "rgba(75, 42, 13, 0.58)", label: "阿里云邮箱账户", language: "zh-CN" },
    "139.com": { logo: "M", accent: "#d94b45", accentHover: "#b93631", tint: "#fbeceb", border: "#efc1be", backdrop: "rgba(75, 25, 24, 0.58)", label: "中国移动 139 邮箱账户", language: "zh-CN" },
    "189.cn": { logo: "M", accent: "#2878c8", accentHover: "#1b5e9f", tint: "#eaf3fc", border: "#bfd8f0", backdrop: "rgba(20, 45, 75, 0.58)", label: "中国电信 189 邮箱账户", language: "zh-CN" },
    "21cn.com": { logo: "M", accent: "#2878c8", accentHover: "#1b5e9f", tint: "#eaf3fc", border: "#bfd8f0", backdrop: "rgba(20, 45, 75, 0.58)", label: "21CN 邮箱账户", language: "zh-CN" },
    "wo.cn": { logo: "M", accent: "#15966d", accentHover: "#0d7554", tint: "#e7f6f0", border: "#b8e2d1", backdrop: "rgba(15, 62, 47, 0.58)", label: "中国联通沃邮箱账户", language: "zh-CN" },
    "tom.com": { logo: "M", accent: "#2684bd", accentHover: "#1b6593", tint: "#e9f4fb", border: "#bfdced", backdrop: "rgba(18, 49, 69, 0.58)", label: "TOM 邮箱账户", language: "zh-CN" },
    "263.net": { logo: "M", accent: "#2878c8", accentHover: "#1b5e9f", tint: "#eaf3fc", border: "#bfd8f0", backdrop: "rgba(20, 45, 75, 0.58)", label: "263 企业邮箱账户", language: "zh-CN" },
    "2980.com": { logo: "M", accent: "#2878c8", accentHover: "#1b5e9f", tint: "#eaf3fc", border: "#bfd8f0", backdrop: "rgba(20, 45, 75, 0.58)", label: "2980 邮箱账户", language: "zh-CN" },
    "88.com": { logo: "M", accent: "#7454b8", accentHover: "#5a3f96", tint: "#f0ebfa", border: "#d0c3eb", backdrop: "rgba(43, 31, 69, 0.58)", label: "完美邮箱账户", language: "zh-CN" },
    "111.com": { logo: "M", accent: "#7454b8", accentHover: "#5a3f96", tint: "#f0ebfa", border: "#d0c3eb", backdrop: "rgba(43, 31, 69, 0.58)", label: "完美邮箱账户", language: "zh-CN" },
    "email.cn": { logo: "M", accent: "#7454b8", accentHover: "#5a3f96", tint: "#f0ebfa", border: "#d0c3eb", backdrop: "rgba(43, 31, 69, 0.58)", label: "完美邮箱账户", language: "zh-CN" },
    "petalmail.com": { logo: "M", accent: "#2878c8", accentHover: "#1b5e9f", tint: "#eaf3fc", border: "#bfd8f0", backdrop: "rgba(20, 45, 75, 0.58)", label: "华为花瓣邮箱账户", language: "zh-CN" }
  };

  // ISP and regional mailbox aliases.
  const providerAliases = {
    // Cyprus
    "cytanet.com.cy": "cyta",

    // South Korea
    "naver.com": "naver",
    "daum.net": "daum",
    "hanmail.net": "daum",
    "kakao.com": "kakao",
    "nate.com": "nate",
    "korea.com": "korea",

    // United Arab Emirates
    "emirates.net.ae": "uae",
    "eim.ae": "etisalat",
    "etisalat.ae": "etisalat",
    "eand.com": "etisalat",
    "du.ae": "du",
    "mail.ae": "uae",

    // New Zealand
    "xtra.co.nz": "spark",
    "clear.net.nz": "spark",
    "paradise.net.nz": "spark",
    "ihug.co.nz": "vodafoneNz",
    "spark.co.nz": "spark",
    "vodafone.co.nz": "vodafoneNz",
    "orcon.net.nz": "orcon",

    // Australia
    "bigpond.com": "telstra",
    "bigpond.net.au": "telstra",
    "telstra.com": "telstra",
    "optusnet.com.au": "optus",
    "iinet.net.au": "iinet",
    "internode.on.net": "iinet",
    "westnet.com.au": "iinet",
    "tpg.com.au": "tpg",
    "dodo.com.au": "dodo",
    "iprimus.com.au": "tpg",
    "ozemail.com.au": "telstra",
    "exemail.com.au": "tpg",
    "aanet.com.au": "tpg",
    "adam.com.au": "iinet",
    "onthenet.com.au": "tpg",

    // Greece
    "otenet.gr": "ote",
    "forthnet.gr": "nova",
    "hol.gr": "nova",
    "hellasnet.gr": "ote",
    "internet.gr": "ote",
    "netone.gr": "ote",
    "ontelecoms.com": "nova",
    "tellas.gr": "nova",
    "vivodinet.gr": "nova",
    "windnet.gr": "nova",

    // Additional common ISP mail domains
    "orange.fr": "orange",
    "wanadoo.fr": "orange",
    "free.fr": "free",
    "sfr.fr": "sfr",
    "neuf.fr": "sfr",
    "t-online.de": "telekom",
    "bluewin.ch": "swisscom",
    "ziggo.nl": "ziggo",
    "kpnmail.nl": "kpn",
    "xs4all.nl": "kpn",
    "telenet.be": "telenet",
    "skynet.be": "proximus",
    "proximus.be": "proximus",
    "telefonica.net": "movistar",
    "movistar.es": "movistar",
    "btinternet.com": "bt",
    "sky.com": "sky",
    "virginmedia.com": "virgin",
    "talktalk.net": "talktalk",
    "rogers.com": "rogers",
    "shaw.ca": "rogers",
    "sympatico.ca": "bell",
    "telus.net": "telus",
    "earthlink.net": "earthlink",
    "optonline.net": "optimum",
    "frontier.com": "frontier",
    "frontiernet.net": "frontier"
  };

  const provider = providerAliases[domain];

  const providerThemes = {
    cyta: {
      logo: "cyta", brandMark: "cyta",
      accent: "#064AC1", accentHover: "#043A9B",
      tint: "#EAF1FF", border: "#B9C9EF",
      backdrop: "rgba(3,29,74,.68)",
      pageBackground: "radial-gradient(ellipse at 8% 12%, rgba(0,123,78,.20), transparent 34%), radial-gradient(ellipse at 92% 18%, rgba(6,74,193,.16), transparent 38%), linear-gradient(125deg,#F3F7FF,#fff 48%,#EEF7F2)",
      heroBackground: "linear-gradient(125deg,#064AC1,#0876D1 58%,#007B4E)",
      panel: "rgba(255,255,255,.97)",
      secondary: "#007B4E",
      label: "Cytanet email address"
    },

    // South Korean email providers
    naver: {
      logo: "N",
      accent: "#03C75A",
      accentHover: "#02A94D",
      tint: "#E9F9EF",
      border: "#B8E8C9",
      backdrop: "rgba(0,65,35,.66)",
      pageBackground: "radial-gradient(ellipse at 12% 12%, rgba(3,199,90,.20), transparent 38%), radial-gradient(ellipse at 90% 85%, rgba(0,110,75,.12), transparent 38%), linear-gradient(130deg,#F0FFF5 0%,#FFFFFF 52%,#E5F8ED 100%)",
      heroBackground: "linear-gradient(125deg,#008A43 0%,#03C75A 58%,#69D99A 100%)",
      panel: "rgba(255,255,255,.97)",
      label: "네이버 이메일 주소",
      language: "ko"
    },
    daum: {
      logo: "D",
      accent: "#4169E1",
      accentHover: "#3153B5",
      tint: "#EDF1FF",
      border: "#C4D0F5",
      backdrop: "rgba(25,42,95,.66)",
      pageBackground: "radial-gradient(ellipse at 10% 12%, rgba(65,105,225,.18), transparent 38%), linear-gradient(130deg,#F2F5FF 0%,#FFFFFF 52%,#E9EEFF 100%)",
      heroBackground: "linear-gradient(125deg,#3153B5 0%,#4169E1 58%,#7896F2 100%)",
      panel: "rgba(255,255,255,.97)",
      label: "다음 이메일 주소",
      language: "ko"
    },
    kakao: {
      logo: "K",
      accent: "#3C1E1E",
      accentHover: "#241212",
      tint: "#FFF8D9",
      border: "#F1E3A2",
      backdrop: "rgba(45,32,10,.66)",
      pageBackground: "radial-gradient(ellipse at 12% 12%, rgba(255,224,80,.30), transparent 38%), linear-gradient(130deg,#FFFCED 0%,#FFFFFF 52%,#FFF5D0 100%)",
      heroBackground: "linear-gradient(125deg,#E8C83B 0%,#FEE500 58%,#FFF3A1 100%)",
      panel: "rgba(255,255,255,.97)",
      label: "카카오 이메일 주소",
      language: "ko"
    },
    nate: {
      logo: "N",
      accent: "#E60026",
      accentHover: "#B9001E",
      tint: "#FFF0F2",
      border: "#F2C1CA",
      backdrop: "rgba(75,0,15,.64)",
      pageBackground: "radial-gradient(ellipse at 12% 12%, rgba(230,0,38,.16), transparent 38%), linear-gradient(130deg,#FFF4F5 0%,#FFFFFF 52%,#FCE8EC 100%)",
      heroBackground: "linear-gradient(125deg,#B9001E 0%,#E60026 58%,#F36A80 100%)",
      panel: "rgba(255,255,255,.97)",
      label: "네이트 이메일 주소",
      language: "ko"
    },
    korea: {
      logo: "K",
      accent: "#174A8B",
      accentHover: "#103768",
      tint: "#EDF3FB",
      border: "#C2D2E8",
      backdrop: "rgba(15,38,75,.66)",
      pageBackground: "radial-gradient(ellipse at 12% 12%, rgba(205,46,58,.12), transparent 35%), radial-gradient(ellipse at 88% 85%, rgba(23,74,139,.15), transparent 38%), linear-gradient(130deg,#F3F7FC 0%,#FFFFFF 52%,#EAF0F8 100%)",
      heroBackground: "linear-gradient(125deg,#174A8B 0%,#315F9D 58%,#CD2E3A 100%)",
      panel: "rgba(255,255,255,.97)",
      label: "한국 이메일 주소",
      language: "ko"
    },

    // United Arab Emirates email providers
    uae: {
      logo: "UAE",
      accent: "#087A45",
      accentHover: "#056238",
      tint: "#EDF8F1",
      border: "#B9DEC8",
      backdrop: "rgba(20,45,32,.68)",
      pageBackground: "radial-gradient(ellipse at 10% 12%, rgba(0,122,69,.20), transparent 36%), radial-gradient(ellipse at 90% 85%, rgba(206,32,54,.12), transparent 38%), linear-gradient(130deg,#F1F9F3 0%,#FFFFFF 52%,#F9EEEE 100%)",
      heroBackground: "linear-gradient(120deg,#087A45 0%,#FFFFFF 48%,#CE2036 100%)",
      panel: "rgba(255,255,255,.97)",
      label: "عنوان البريد الإلكتروني",
      language: "ar"
    },
    etisalat: {
      logo: "e&",
      accent: "#E60000",
      accentHover: "#B80000",
      tint: "#FFF0F0",
      border: "#F0BABA",
      backdrop: "rgba(75,0,0,.66)",
      pageBackground: "radial-gradient(ellipse at 12% 12%, rgba(230,0,0,.16), transparent 38%), linear-gradient(130deg,#FFF5F5 0%,#FFFFFF 52%,#FCEAEA 100%)",
      heroBackground: "linear-gradient(125deg,#B80000 0%,#E60000 58%,#F16A6A 100%)",
      panel: "rgba(255,255,255,.97)",
      label: "بريد اتصالات الإلكتروني",
      language: "ar"
    },
    du: {
      logo: "du",
      accent: "#6B2C91",
      accentHover: "#51206F",
      tint: "#F4ECF8",
      border: "#D8C2E5",
      backdrop: "rgba(45,20,65,.66)",
      pageBackground: "radial-gradient(ellipse at 12% 12%, rgba(107,44,145,.18), transparent 38%), linear-gradient(130deg,#FAF5FC 0%,#FFFFFF 52%,#F0E6F5 100%)",
      heroBackground: "linear-gradient(125deg,#51206F 0%,#6B2C91 58%,#A66BC1 100%)",
      panel: "rgba(255,255,255,.97)",
      label: "بريد du الإلكتروني",
      language: "ar"
    },

    telstra: { accent: "#1688C9", accentHover: "#086CA8", tint: "#E8F5FC", border: "#B9DDEE", backdrop: "rgba(0,48,78,.60)", pageBackground: "radial-gradient(circle at 12% 15%,#D9F1FC,transparent 38%),linear-gradient(130deg,#F4FAFE,#fff 55%,#EAF5FB)", heroBackground: "linear-gradient(120deg,#005A9C,#1688C9)", label: "Telstra email address" },
    spark: { accent: "#6B2FA0", accentHover: "#51217C", tint: "#F2EAF8", border: "#D6C1E7", backdrop: "rgba(42,18,62,.60)", pageBackground: "radial-gradient(circle at 12% 12%,#E8DDF3,transparent 38%),linear-gradient(130deg,#F8F4FB,#fff 55%,#F1EAF7)", heroBackground: "linear-gradient(120deg,#542078,#8A48B5)", label: "New Zealand ISP email address" },
    vodafoneNz: { accent: "#E60000", accentHover: "#B80000", tint: "#FCEAEA", border: "#F0BABA", backdrop: "rgba(74,0,0,.58)", pageBackground: "radial-gradient(circle at 12% 12%,#F9DADA,transparent 38%),linear-gradient(130deg,#FFF5F5,#fff 55%,#FBEAEA)", heroBackground: "linear-gradient(120deg,#B80000,#E60000)", label: "Vodafone New Zealand email address" },
    orcon: { accent: "#E66B24", accentHover: "#BF5018", tint: "#FFF0E6", border: "#F3C9AD", backdrop: "rgba(78,39,15,.58)", pageBackground: "linear-gradient(130deg,#FFF5ED,#fff 55%,#FCEBDD)", heroBackground: "linear-gradient(120deg,#B94D16,#F18A3B)", label: "Orcon email address" },
    optus: { accent: "#D6007F", accentHover: "#AC0066", tint: "#FCE8F4", border: "#EABBD8", backdrop: "rgba(65,0,39,.58)", pageBackground: "radial-gradient(circle at 12% 12%,#F7DCEC,transparent 38%),linear-gradient(130deg,#FFF5FA,#fff 55%,#F8EAF3)", heroBackground: "linear-gradient(120deg,#9E005D,#E00083)", label: "Optus email address" },
    iinet: { accent: "#4B267A", accentHover: "#371B5C", tint: "#F0EAF7", border: "#D0C0E2", backdrop: "rgba(37,20,58,.58)", pageBackground: "linear-gradient(130deg,#F7F3FA,#fff 55%,#EEE7F5)", heroBackground: "linear-gradient(120deg,#35145F,#7546A6)", label: "iiNet email address" },
    tpg: { accent: "#E34B36", accentHover: "#BD3828", tint: "#FCEBE8", border: "#EFC1BA", backdrop: "rgba(72,28,22,.58)", pageBackground: "linear-gradient(130deg,#FFF4F1,#fff 55%,#FCE8E4)", heroBackground: "linear-gradient(120deg,#B82F23,#ED654F)", label: "TPG email address" },
    dodo: { accent: "#F5A623", accentHover: "#D58B12", tint: "#FFF6E5", border: "#F1D7A7", backdrop: "rgba(76,48,0,.58)", pageBackground: "linear-gradient(130deg,#FFFAEE,#fff 55%,#FFF1D2)", heroBackground: "linear-gradient(120deg,#D48B10,#F5B83D)", label: "Dodo email address" },
    ote: { accent: "#0876B9", accentHover: "#055B90", tint: "#E8F3FA", border: "#B8D6E8", backdrop: "rgba(8,42,66,.58)", pageBackground: "linear-gradient(130deg,#F1F8FC,#fff 55%,#E5F1F8)", heroBackground: "linear-gradient(120deg,#075B91,#168DC7)", label: "Greek ISP email address" },
    nova: { accent: "#542078", accentHover: "#3D165B", tint: "#F1EAF6", border: "#D2C1E0", backdrop: "rgba(42,18,62,.58)", pageBackground: "linear-gradient(130deg,#F8F3FB,#fff 55%,#EEE5F5)", heroBackground: "linear-gradient(120deg,#3D165B,#8050A5)", label: "Greek ISP email address" },
    orange: { accent: "#F16E00", accentHover: "#C95A00", tint: "#FFF1E5", border: "#F2C9A6", backdrop: "rgba(75,42,13,.58)", pageBackground: "linear-gradient(130deg,#FFF7EE,#fff 55%,#FDEBD8)", heroBackground: "linear-gradient(120deg,#C95600,#F28A24)", label: "Orange email address" },
    free: { accent: "#C9002B", accentHover: "#A00022", tint: "#FBE9ED", border: "#E8B9C3", backdrop: "rgba(65,0,15,.58)", pageBackground: "linear-gradient(130deg,#FFF3F5,#fff 55%,#F8E7EB)", heroBackground: "linear-gradient(120deg,#A00022,#E00035)", label: "Free email address" },
    sfr: { accent: "#D71920", accentHover: "#AD1117", tint: "#FBEAEC", border: "#EABDC0", backdrop: "rgba(65,0,0,.58)", pageBackground: "linear-gradient(130deg,#FFF4F4,#fff 55%,#FBE7E8)", heroBackground: "linear-gradient(120deg,#A80E14,#E22D33)", label: "SFR email address" },
    telekom: { accent: "#E20074", accentHover: "#B9005F", tint: "#FCE8F2", border: "#EABAD2", backdrop: "rgba(65,0,35,.58)", pageBackground: "linear-gradient(130deg,#FFF3F8,#fff 55%,#F8E6F0)", heroBackground: "linear-gradient(120deg,#A90057,#E20074)", label: "Telekom email address" },
    swisscom: { accent: "#0066CC", accentHover: "#004F9E", tint: "#E8F2FC", border: "#B9D2ED", backdrop: "rgba(0,35,75,.58)", pageBackground: "linear-gradient(130deg,#F2F7FD,#fff 55%,#E6F0FB)", heroBackground: "linear-gradient(120deg,#004F9E,#1684E8)", label: "Swisscom email address" },
    ziggo: { accent: "#F36C21", accentHover: "#C95416", tint: "#FFF0E6", border: "#F1C8AE", backdrop: "rgba(72,35,10,.58)", pageBackground: "linear-gradient(130deg,#FFF6EF,#fff 55%,#FCEBDD)", heroBackground: "linear-gradient(120deg,#C95416,#F5823B)", label: "Ziggo email address" },
    kpn: { accent: "#00A88F", accentHover: "#008570", tint: "#E6F7F4", border: "#B4E2D9", backdrop: "rgba(0,55,46,.58)", pageBackground: "linear-gradient(130deg,#F0FBF8,#fff 55%,#E2F5F0)", heroBackground: "linear-gradient(120deg,#008570,#16B99F)", label: "KPN email address" },
    telenet: { accent: "#E60000", accentHover: "#B80000", tint: "#FCEAEA", border: "#F0BABA", backdrop: "rgba(74,0,0,.58)", pageBackground: "linear-gradient(130deg,#FFF5F5,#fff 55%,#FBEAEA)", heroBackground: "linear-gradient(120deg,#B80000,#E60000)", label: "Telenet email address" },
    proximus: { accent: "#5B2C83", accentHover: "#431F62", tint: "#F0EAF6", border: "#D0C0E0", backdrop: "rgba(40,20,60,.58)", pageBackground: "linear-gradient(130deg,#F7F3FA,#fff 55%,#EEE7F4)", heroBackground: "linear-gradient(120deg,#431F62,#7A4BA3)", label: "Proximus email address" },
    movistar: { accent: "#019DF4", accentHover: "#007FC7", tint: "#E6F5FE", border: "#B5DFF5", backdrop: "rgba(0,45,75,.58)", pageBackground: "linear-gradient(130deg,#F0FAFF,#fff 55%,#E3F4FC)", heroBackground: "linear-gradient(120deg,#007FC7,#19AEF7)", label: "Movistar email address" },
    bt: { accent: "#5514B4", accentHover: "#3F0F88", tint: "#F0EAFE", border: "#CFC0F1", backdrop: "rgba(35,15,75,.58)", pageBackground: "linear-gradient(130deg,#F7F3FE,#fff 55%,#EEE8FC)", heroBackground: "linear-gradient(120deg,#3F0F88,#7042C8)", label: "BT email address" },
    sky: { accent: "#0072C9", accentHover: "#00599E", tint: "#E8F3FC", border: "#B9D6ED", backdrop: "rgba(0,35,70,.58)", pageBackground: "linear-gradient(130deg,#F2F8FD,#fff 55%,#E6F1FA)", heroBackground: "linear-gradient(120deg,#00599E,#1786D8)", label: "Sky email address" },
    virgin: { accent: "#E10A0A", accentHover: "#B30808", tint: "#FCEAEA", border: "#F0BABA", backdrop: "rgba(74,0,0,.58)", pageBackground: "linear-gradient(130deg,#FFF5F5,#fff 55%,#FBEAEA)", heroBackground: "linear-gradient(120deg,#B30808,#E10A0A)", label: "Virgin Media email address" },
    talktalk: { accent: "#008A9B", accentHover: "#006B78", tint: "#E7F5F6", border: "#B8DDE0", backdrop: "rgba(0,45,50,.58)", pageBackground: "linear-gradient(130deg,#F1FAFA,#fff 55%,#E4F3F4)", heroBackground: "linear-gradient(120deg,#006B78,#11A7B8)", label: "TalkTalk email address" },
    rogers: { accent: "#D71920", accentHover: "#AD1117", tint: "#FBEAEC", border: "#EABDC0", backdrop: "rgba(65,0,0,.58)", pageBackground: "linear-gradient(130deg,#FFF4F4,#fff 55%,#FBE7E8)", heroBackground: "linear-gradient(120deg,#A80E14,#E22D33)", label: "Rogers email address" },
    bell: { accent: "#00549A", accentHover: "#003F75", tint: "#E8F1F8", border: "#B8D0E2", backdrop: "rgba(0,30,60,.58)", pageBackground: "linear-gradient(130deg,#F2F7FB,#fff 55%,#E5EFF7)", heroBackground: "linear-gradient(120deg,#003F75,#1678BB)", label: "Bell email address" },
    telus: { accent: "#4B286D", accentHover: "#371D51", tint: "#F0EAF5", border: "#D0C0DF", backdrop: "rgba(35,20,50,.58)", pageBackground: "linear-gradient(130deg,#F7F3FA,#fff 55%,#EEE7F3)", heroBackground: "linear-gradient(120deg,#371D51,#70469A)", label: "TELUS email address" },
    earthlink: { accent: "#006A8E", accentHover: "#004F6A", tint: "#E8F4F8", border: "#B9D9E4", backdrop: "rgba(0,35,50,.58)", pageBackground: "linear-gradient(130deg,#F1F8FA,#fff 55%,#E5F2F6)", heroBackground: "linear-gradient(120deg,#004F6A,#1689B1)", label: "EarthLink email address" },
    optimum: { accent: "#006B4F", accentHover: "#004F3A", tint: "#E8F5F0", border: "#B9DED0", backdrop: "rgba(0,40,28,.58)", pageBackground: "linear-gradient(130deg,#F1F9F5,#fff 55%,#E4F2EB)", heroBackground: "linear-gradient(120deg,#004F3A,#16966E)", label: "Optimum email address" },
    frontier: { accent: "#C41230", accentHover: "#990D25", tint: "#FBE9ED", border: "#EAB9C4", backdrop: "rgba(65,0,15,.58)", pageBackground: "linear-gradient(130deg,#FFF3F5,#fff 55%,#F8E7EB)", heroBackground: "linear-gradient(120deg,#990D25,#DC2445)", label: "Frontier email address" }
  };

  if (provider && providerThemes[provider]) return providerThemes[provider];
  if (themes[domain]) return themes[domain];

  // Country-specific custom email domains.
  if (/\.(kr|co\.kr|or\.kr|ne\.kr|re\.kr|pe\.kr|go\.kr|ac\.kr)$/i.test(domain)) {
    return providerThemes.korea;
  }

  if (/\.(ae|co\.ae|net\.ae|org\.ae|gov\.ae|ac\.ae)$/i.test(domain)) {
    return providerThemes.uae;
  }

  // Chinese custom domains use a consistent local-language theme.
  const isChineseDomain = /(?:\.cn|\.com\.cn|\.net\.cn|\.org\.cn|中国|xn--fiqs8s)$/i.test(domain);

  if (isChineseDomain) {
    return {
      logo: "M",
      accent: "#2878c8",
      accentHover: "#1b5e9f",
      tint: "#eaf3fc",
      border: "#bfd8f0",
      backdrop: "rgba(20, 45, 75, 0.58)",
      label: "企业邮箱账户",
      language: "zh-CN"
    };
  }

  // Unknown personal/company domains get a stable domain-specific palette.
  if (domain) {
    let hash = 0;
    for (let i = 0; i < domain.length; i += 1) {
      hash = (hash * 31 + domain.charCodeAt(i)) >>> 0;
    }

    const hue = hash % 360;

    return {
      logo: "M",
      accent: `hsl(${hue} 62% 42%)`,
      accentHover: `hsl(${hue} 62% 32%)`,
      tint: `hsl(${hue} 65% 96%)`,
      border: `hsl(${hue} 42% 82%)`,
      backdrop: `hsla(${hue}, 42%, 18%, .58)`,
      pageBackground: `radial-gradient(ellipse at 12% 10%, hsla(${hue},70%,75%,.35), transparent 38%), linear-gradient(130deg, hsl(${hue} 60% 97%), #fff 55%, hsl(${(hue + 35) % 360} 55% 95%))`,
      heroBackground: `linear-gradient(120deg,hsl(${hue} 62% 34%),hsl(${(hue + 35) % 360} 62% 48%))`,
      label: "Email address",
      language: "en"
    };
  }

  return {
    logo: "M",
    accent: "#1a73e8",
    accentHover: "#1558b0",
    tint: "#e8f0fe",
    border: "#c6dafc",
    backdrop: "rgba(32, 33, 36, 0.55)",
    label: "Email address",
    language: "en"
  };
}

export default function App() {
  const [user, setUser] = useState(null);
  const [backend, setBackend] = useState("Connecting...");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [folderPath, setFolderPath] = useState([]);
  const [driveLoading, setDriveLoading] = useState(false);

  const activeEmail = user?.email || email;
  const emailTheme = getEmailTheme(activeEmail);

  const themeVariables = {
    "--theme-accent": emailTheme.accent,
    "--theme-accent-hover": emailTheme.accentHover,
    "--theme-tint": emailTheme.tint,
    "--theme-border": emailTheme.border,
    "--theme-backdrop": emailTheme.backdrop,
    "--theme-panel": "rgba(255,255,255,0.94)",
    "--theme-text": "#263445",
    "--theme-muted": "#64748b",
    "--theme-page-bg": emailTheme.pageBackground || `linear-gradient(135deg, ${emailTheme.tint} 0%, #ffffff 52%, ${emailTheme.tint} 100%)`,
    "--theme-secondary": emailTheme.secondary || "#007B4E",
    "--theme-card": emailTheme.panel || "rgba(255,255,255,0.94)"
  };

  const emailDomain = String(activeEmail || "")
    .trim()
    .toLowerCase()
    .match(/^[^@\s]+@([^@\s]+)$/)?.[1] || "";

  const driveName = "My Drive";

  const emailFaviconUrl = emailDomain
    ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(emailDomain)}&sz=128`
    : "";

  const fileInput = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const emailFromUrl = params.get("email");

    if (emailFromUrl) {
      setEmail(emailFromUrl.trim());
      setShowAuthModal(true);
    }
  }, []);

  const currentFolder = folderPath.length
    ? folderPath[folderPath.length - 1]
    : null;

  const currentFolderId = currentFolder?.id || null;

  useEffect(() => {
    fetch(`${API}/health`)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data) => setBackend(data.status))
      .catch(() => setBackend("offline"));

    fetch(`${API}/auth/me`, { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) return null;
        return response.json();
      })
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {});
  }, []);

  const loadDrive = useCallback(async () => {
    if (!user) return;

    setDriveLoading(true);
    setError("");

    try {
      const query = currentFolderId
        ? `?folderId=${encodeURIComponent(currentFolderId)}`
        : "";

      const response = await fetch(`${API}/files${query}`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load your files.");
      }

      setFiles(data.files || []);
      setFolders(data.folders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setDriveLoading(false);
    }
  }, [user, currentFolderId]);

  useEffect(() => {
    if (user) loadDrive();
  }, [user, loadDrive]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    const payload = {
      email: formData.get("email"),
      password: formData.get("password")
    };

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      setFolderPath([]);
      setUser(data.user);
      setShowAuthModal(false);
      setSuccess(data.message || `Welcome to ${driveName}!`);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/auth/logout`, {
        method: "POST",
        credentials: "include"
      });

      if (!response.ok) throw new Error("Unable to sign out.");

      setUser(null);
      setFiles([]);
      setFolders([]);
      setFolderPath([]);
      setSuccess("You have signed out successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function createFolder() {
    const name = window.prompt("Enter a name for your new folder:");
    if (!name?.trim()) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API}/files/folders`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          parentId: currentFolderId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not create folder.");
      }

      setSuccess("Folder created successfully.");
      await loadDrive();
    } catch (err) {
      setError(err.message);
    }
  }

  async function uploadFile(event) {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const form = new FormData();
      form.append("file", selectedFile);

      if (currentFolderId) {
        form.append("folderId", String(currentFolderId));
      }

      const response = await fetch(`${API}/files/upload`, {
        method: "POST",
        credentials: "include",
        body: form
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed.");
      }

      setSuccess(`${selectedFile.name} uploaded successfully.`);
      await loadDrive();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  }

  async function downloadFile(file) {
    setError("");

    try {
      const response = await fetch(`${API}/files/${file.id}/download`, {
        credentials: "include"
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Download failed.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  }

  async function renameFile(file) {
    const name = window.prompt("Enter the new file name:", file.name);

    if (!name?.trim() || name.trim() === file.name) return;

    await updateItem(`/files/${file.id}`, { name: name.trim() });
  }

  async function renameFolder(folder) {
    const name = window.prompt("Enter the new folder name:", folder.name);

    if (!name?.trim() || name.trim() === folder.name) return;

    await updateItem(`/files/folders/${folder.id}`, {
      name: name.trim()
    });

    setFolderPath((previous) =>
      previous.map((item) =>
        item.id === folder.id ? { ...item, name: name.trim() } : item
      )
    );
  }

  async function updateItem(endpoint, payload) {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API}${endpoint}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Update failed.");
      }

      setSuccess(data.message || "Updated successfully.");
      await loadDrive();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteFile(file) {
    if (!window.confirm(`Permanently delete "${file.name}"?`)) return;
    await deleteItem(`/files/${file.id}`);
  }

  async function deleteFolder(folder) {
    if (!window.confirm(`Delete the empty folder "${folder.name}"?`)) return;
    await deleteItem(`/files/folders/${folder.id}`);
  }

  async function deleteItem(endpoint) {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API}${endpoint}`, {
        method: "DELETE",
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Delete failed.");
      }

      setSuccess(data.message || "Deleted successfully.");
      await loadDrive();
    } catch (err) {
      setError(err.message);
    }
  }

  function openFolder(folder) {
    setFolderPath((previous) => [...previous, folder]);
  }

  function goToFolder(index) {
    setFolderPath((previous) => previous.slice(0, index));
  }

  function formatSize(bytes) {
    if (bytes === 0) return "0 bytes";
    if (!bytes) return "—";

    const units = ["bytes", "KB", "MB", "GB"];
    const index = Math.min(
      Math.floor(Math.log(bytes) / Math.log(1024)),
      units.length - 1
    );

    return `${(bytes / Math.pow(1024, index)).toFixed(1)} ${units[index]}`;
  }

  const isKorean = emailTheme.language === "ko";
  const isArabic = emailTheme.language === "ar";
  const isChinese = emailTheme.language === "zh-CN";

  const translations = {
    signIn: isKorean ? "로그인" : isArabic ? "تسجيل الدخول" : isChinese ? "登录" : "Sign in",
    continueTo: isKorean ? `${driveName}(으)로 계속` : isArabic ? `${driveName} للمتابعة` : isChinese ? `继续使用 ${driveName}` : `Continue to ${driveName}`,
    email: isKorean ? "이메일 주소" : isArabic ? "عنوان البريد الإلكتروني" : isChinese ? "电子邮箱" : "Email address",
    emailPlaceholder: isKorean ? "이메일 주소를 입력하세요" : isArabic ? "أدخل بريدك الإلكتروني" : isChinese ? "请输入电子邮箱地址" : "Enter your email",
    password: isKorean ? "비밀번호" : isArabic ? "كلمة المرور" : isChinese ? "密码" : "Password",
    passwordPlaceholder: isKorean ? "비밀번호를 입력하세요" : isArabic ? "أدخل كلمة المرور" : isChinese ? "请输入密码" : "Enter your password",
    show: isKorean ? "표시" : isArabic ? "إظهار" : isChinese ? "显示" : "Show",
    hide: isKorean ? "숨기기" : isArabic ? "إخفاء" : isChinese ? "隐藏" : "Hide",
    signingIn: isKorean ? "로그인 중..." : isArabic ? "جارٍ تسجيل الدخول..." : isChinese ? "正在登录…" : "Signing in...",
    existingAccount: isKorean
      ? `기존 ${driveName} 계정으로 로그인하세요.`
      : isArabic
        ? `سجّل الدخول باستخدام حساب ${driveName} الحالي.`
        : isChinese
          ? `使用您现有的 ${driveName} 账户登录。`
          : `Sign in with your existing ${driveName} account.`
  };

  // Signed-in My Drive dashboard.
  if (user) {
    return (
      <main
        className="page"
        style={{
          ...themeVariables,
          minHeight: "100vh",
          background: emailTheme.pageBackground || `linear-gradient(135deg, ${emailTheme.tint} 0%, #ffffff 52%, ${emailTheme.tint} 100%)`,
          color: "var(--theme-text)",
          transition: "background 220ms ease"
        }}
      >
        <header
          className="topbar"
          style={{
            background: "var(--theme-card)",
            borderBottom: `1px solid ${emailTheme.border}`,
            color: "var(--theme-text)"
          }}
        >
          <a
            className="brand"
            href="/"
            onClick={(event) => {
              event.preventDefault();
              setFolderPath([]);
            }}
          >
            <span
              className="brand-icon"
              aria-hidden="true"
              style={{
                width: 36,
                height: 36,
                minWidth: 36,
                display: "inline-grid",
                placeItems: "center",
                borderRadius: 10,
                background: emailTheme.accent,
                color: "#fff",
                boxShadow: `0 2px 7px ${emailTheme.accent}44`,
                fontSize: 20,
                fontWeight: 800,
                lineHeight: 1
              }}
            >
              M
            </span>
            <span>{driveName}</span>
          </a>

          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ color: "#64748b", fontSize: 14 }}>
              {user.name || user.email}
            </span>

            <button
              className="show-password"
              type="button"
              onClick={handleLogout}
              disabled={loading}
            >
              Sign out
            </button>
          </div>
        </header>

        <section style={{ ...styles.dashboard, background: "transparent" }}>
          <aside style={styles.sidebar}>
            <button
              type="button"
              style={styles.sidebarButton}
              onClick={() => setFolderPath([])}
            >
              ☁ {driveName}
            </button>

            <div style={styles.sidebarInfo}>
              <strong>Storage</strong>
              <p>Files are stored securely in your private cloud.</p>
              <small>LocalStack S3 storage</small>
            </div>
          </aside>

          <section style={styles.driveMain}>
            <div style={styles.driveHeading}>
              <div>
                <h1 style={styles.driveTitle}>{driveName}</h1>
                <p style={styles.driveSubtitle}>
                  Manage your files and folders.
                </p>
              </div>

              <div style={styles.toolbar}>
                <button
                  style={styles.secondaryButton}
                  type="button"
                  onClick={createFolder}
                >
                  + New folder
                </button>

                <button
                  style={styles.primaryButton}
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  disabled={loading}
                >
                  ↑ Upload file
                </button>

                <input
                  ref={fileInput}
                  type="file"
                  hidden
                  onChange={uploadFile}
                />
              </div>
            </div>

            <nav style={styles.breadcrumbs}>
              <button
                type="button"
                onClick={() => goToFolder(0)}
                style={styles.breadcrumbButton}
              >
                {driveName}
              </button>

              {folderPath.map((folder, index) => (
                <span key={folder.id}>
                  <span style={{ color: "#94a3b8" }}> / </span>
                  <button
                    type="button"
                    style={styles.breadcrumbButton}
                    onClick={() => goToFolder(index + 1)}
                  >
                    {folder.name}
                  </button>
                </span>
              ))}
            </nav>

            {error && <p style={styles.error}>{error}</p>}
            {success && <p style={styles.success}>{success}</p>}

            {loading && (
              <p style={styles.notice}>Processing your request...</p>
            )}

            {driveLoading ? (
              <p style={styles.notice}>Loading your files...</p>
            ) : (
              <>
                <div style={styles.sectionHeading}>
                  <h2>Folders</h2>
                  <span>{folders.length} folders</span>
                </div>

                {folders.length === 0 ? (
                  <p style={styles.emptyText}>No folders here yet.</p>
                ) : (
                  <div style={styles.folderGrid}>
                    {folders.map((folder) => (
                      <div key={folder.id} style={styles.folderCard}>
                        <button
                          type="button"
                          style={styles.folderOpen}
                          onClick={() => openFolder(folder)}
                        >
                          <span style={{ fontSize: 27 }}>📁</span>
                          <span style={styles.itemName}>{folder.name}</span>
                        </button>

                        <div style={styles.itemActions}>
                          <button
                            type="button"
                            onClick={() => renameFolder(folder)}
                          >
                            Rename
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteFolder(folder)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div style={styles.sectionHeading}>
                  <h2>Files</h2>
                  <span>{files.length} files</span>
                </div>

                {files.length === 0 ? (
                  <div style={styles.emptyBox}>
                    <div style={{ fontSize: 40 }}>☁</div>
                    <strong>No files here yet</strong>
                    <p>Choose Upload file to add your first document.</p>
                  </div>
                ) : (
                  <div style={styles.fileTable}>
                    <div style={styles.fileHeader}>
                      <span>Name</span>
                      <span>Size</span>
                      <span>Date added</span>
                      <span>Actions</span>
                    </div>

                    {files.map((file) => (
                      <div key={file.id} style={styles.fileRow}>
                        <span style={styles.fileName}>📄 {file.name}</span>
                        <span>{formatSize(file.size)}</span>
                        <span>
                          {file.created_at
                            ? new Date(
                                file.created_at.replace(" ", "T") + "Z"
                              ).toLocaleDateString()
                            : "—"}
                        </span>

                        <span style={styles.fileActions}>
                          <button
                            type="button"
                            onClick={() => downloadFile(file)}
                          >
                            Download
                          </button>
                          <button
                            type="button"
                            onClick={() => renameFile(file)}
                          >
                            Rename
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteFile(file)}
                          >
                            Delete
                          </button>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        </section>

        <footer>
          <span>© 2026 {driveName}</span>
          <span className="status">Backend: {backend}</span>
        </footer>
      </main>
    );
  }

  // Public landing page with a sign-in-only dialog.
  return (
    <main
      className="page"
      style={{
        ...themeVariables,
        minHeight: "100vh",
        background: emailTheme.pageBackground || `linear-gradient(135deg, ${emailTheme.tint} 0%, #ffffff 48%, ${emailTheme.tint} 100%)`,
        transition: "background 220ms ease",
        color: "#202124",
        fontFamily: "Arial, Roboto, sans-serif"
      }}
    >
      <header
        className="topbar"
        style={{
          minHeight: 76,
          padding: "0 4.5%",
          background: "var(--theme-card)",
          borderBottom: "1px solid #e8eaed",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20
        }}
      >
        <a
          className="brand"
          href="/"
          aria-label={`${driveName} home`}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            color: "#5f6368",
            textDecoration: "none",
            fontSize: 22,
            fontWeight: 500
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 42,
              height: 42,
              minWidth: 42,
              display: "grid",
              placeItems: "center",
              borderRadius: 12,
              background: emailTheme.accent,
              color: "#fff",
              boxShadow: `0 3px 10px ${emailTheme.accent}44`,
              fontSize: 25,
              fontWeight: 800,
              lineHeight: 1
            }}
          >
            M
          </span>
          <span>{driveName}</span>
        </a>

        <button
          type="button"
          onClick={() => {
            setError("");
            setSuccess("");
            setShowAuthModal(true);
          }}
          style={{
            border: 0,
            borderRadius: 22,
            padding: "11px 24px",
            background: emailTheme.accent,
            color: "#fff",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          Sign in
        </button>
      </header>

      <section
        style={{
          width: "min(1180px, 90%)",
          minHeight: "calc(100vh - 150px)",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.1fr) minmax(280px, 0.9fr)",
          alignItems: "center",
          gap: 48,
          padding: "64px 0"
        }}
      >
        <div style={{ maxWidth: 590 }}>
          <div
            style={{
              color: emailTheme.accent,
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: 1.2,
              marginBottom: 18
            }}
          >
            YOUR FILES, ALL IN ONE PLACE
          </div>

          <h1
            style={{
              margin: "0 0 22px",
              color: "#202124",
              fontSize: "clamp(42px, 6vw, 66px)",
              lineHeight: 1.08,
              letterSpacing: "-2.5px",
              fontWeight: 500
            }}
          >
            Everything you need.
            <br />
            <span style={{ color: emailTheme.accent }}>
              Right where you need it.
            </span>
          </h1>

          <p
            style={{
              maxWidth: 520,
              color: "#5f6368",
              fontSize: 18,
              lineHeight: 1.65,
              margin: "0 0 30px"
            }}
          >
            Store, organize, and access your documents and files from one
            simple, secure place.
          </p>

          <button
            type="button"
            onClick={() => {
              setError("");
              setSuccess("");
              setShowAuthModal(true);
            }}
            style={{
              border: 0,
              borderRadius: 24,
              padding: "14px 30px",
              background: emailTheme.accent,
              color: "#fff",
              fontSize: 15,
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 2px 5px rgba(60,64,67,.2)"
            }}
          >
            Open {driveName}
          </button>

          <p style={{ marginTop: 22, color: "#80868b", fontSize: 13 }}>
            Sign in to access your personal files and folders.
          </p>
        </div>

        <div
          aria-hidden="true"
          style={{
            minHeight: 330,
            display: "grid",
            placeItems: "center",
            borderRadius: 32,
            background: emailTheme.heroBackground ||
              `radial-gradient(circle at 50% 45%, ${emailTheme.tint} 0%, ${emailTheme.border}55 38%, transparent 72%)`
          }}
        >
          <div
            style={{
              width: "min(330px, 80%)",
              padding: 28,
              borderRadius: 22,
              background: "#fff",
              boxShadow: "0 8px 32px rgba(60,64,67,.12)",
              transform: "rotate(-3deg)"
            }}
          >
            <div style={{ display: "flex", gap: 8, marginBottom: 25 }}>
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#4285f4" }} />
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#34a853" }} />
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#fbbc04" }} />
            </div>

            {[
              ["📁", "My documents", "#e8f0fe"],
              ["🖼️", "Photos", "#e6f4ea"],
              ["📄", "Project notes.pdf", "#fce8e6"],
              ["📊", "Budget.xlsx", "#fef7e0"]
            ].map(([icon, name, tint]) => (
              <div
                key={name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "13px 10px",
                  borderBottom: "1px solid #f1f3f4",
                  color: "#3c4043",
                  fontSize: 14
                }}
              >
                <span
                  style={{
                    width: 38,
                    height: 38,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 10,
                    background: tint,
                    fontSize: 19
                  }}
                >
                  {icon}
                </span>
                {name}
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer
        style={{
          padding: "18px 5%",
          borderTop: "1px solid #e8eaed",
          background: "#fff",
          color: "#80868b",
          fontSize: 12,
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap"
        }}
      >
        <span>© 2026 {driveName}</span>
        <span>Backend: {backend}</span>
      </footer>

      {showAuthModal && (
        <div
          role="presentation"
          onClick={() => {
            if (!loading) setShowAuthModal(false);
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "grid",
            placeItems: "center",
            padding: 20,
            background: emailTheme.backdrop,
            overflowY: "auto"
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-heading"
            dir={isArabic ? "rtl" : "ltr"}
            onClick={(event) => event.stopPropagation()}
            style={{
              position: "relative",
              width: "min(440px, 100%)",
              boxSizing: "border-box",
              padding: "42px 40px 34px",
              borderRadius: 18,
              background: emailTheme.tint,
              border: `1px solid ${emailTheme.border}`,
              boxShadow: "0 16px 48px rgba(0,0,0,.22)",
              maxHeight: "calc(100vh - 40px)",
              overflowY: "auto",
              textAlign: "center"
            }}
          >
            <button
              type="button"
              aria-label="Close sign-in window"
              onClick={() => {
                if (!loading) {
                  setShowAuthModal(false);
                  setError("");
                  setSuccess("");
                }
              }}
              disabled={loading}
              style={{
                position: "absolute",
                top: 14,
                right: 17,
                border: 0,
                background: "transparent",
                color: emailTheme.accent,
                fontSize: 26,
                cursor: loading ? "not-allowed" : "pointer"
              }}
            >
              ×
            </button>

            <div
              style={{
                margin: "0 auto 18px",
                width: 42,
                height: 42,
                display: "grid",
                placeItems: "center",
                borderRadius: 12,
                background: "#fff",
                border: `1px solid ${emailTheme.border}`,
                color: emailTheme.accent,
                fontSize: 25,
                overflow: "hidden"
              }}
              aria-hidden="true"
            >
              <span
                style={{
                  gridArea: "1 / 1",
                  width: 30,
                  height: 30,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 7,
                  background: emailTheme.tint,
                  color: emailTheme.accent,
                  fontWeight: 800,
                  fontSize: 18,
                  lineHeight: 1
                }}
              >
                {(emailDomain.split(".")[0] || "M").charAt(0).toUpperCase()}
              </span>

              {emailFaviconUrl && (
                <img
                  src={emailFaviconUrl}
                  alt=""
                  width="30"
                  height="30"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                  style={{
                    gridArea: "1 / 1",
                    width: 30,
                    height: 30,
                    objectFit: "contain",
                    borderRadius: 6,
                    background: "#fff"
                  }}
                />
              )}
            </div>

            <h2
              id="auth-heading"
              style={{
                margin: "0 0 9px",
                color: "#202124",
                fontSize: 25,
                fontWeight: 500
              }}
            >
              {translations.signIn}
            </h2>

            <p style={{ margin: "0 0 26px", color: "#5f6368", fontSize: 14 }}>
              {translations.continueTo}
            </p>

            <form
              onSubmit={handleSubmit}
              style={{ textAlign: isArabic ? "right" : "left" }}
            >
              <label
                style={{
                  display: "block",
                  marginBottom: 18,
                  color: "#3c4043",
                  fontSize: 13,
                  fontWeight: 600
                }}
              >
                {translations.email}

                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={translations.emailPlaceholder}
                  autoComplete="email"
                  required
                  style={{
                    display: "block",
                    boxSizing: "border-box",
                    width: "100%",
                    marginTop: 8,
                    padding: "13px 12px",
                    border: "1px solid #dadce0",
                    borderRadius: 6,
                    outlineColor: emailTheme.accent,
                    borderColor: email ? emailTheme.border : "#dadce0",
                    fontSize: 15,
                    direction: isArabic ? "rtl" : "ltr"
                  }}
                />
              </label>

              <label
                style={{
                  display: "block",
                  marginBottom: 8,
                  color: "#3c4043",
                  fontSize: 13,
                  fontWeight: 600
                }}
              >
                {translations.password}

                <div style={{ position: "relative", marginTop: 8 }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder={translations.passwordPlaceholder}
                    autoComplete="current-password"
                    minLength={8}
                    maxLength={72}
                    required
                    style={{
                      display: "block",
                      boxSizing: "border-box",
                      width: "100%",
                      padding: "13px 58px 13px 12px",
                      border: "1px solid #dadce0",
                      borderRadius: 6,
                      outlineColor: emailTheme.accent,
                      fontSize: 15,
                      direction: isArabic ? "rtl" : "ltr"
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    style={{
                      position: "absolute",
                      right: isArabic ? "auto" : 10,
                      left: isArabic ? 10 : "auto",
                      top: "50%",
                      transform: "translateY(-50%)",
                      border: 0,
                      background: "transparent",
                      color: emailTheme.accent,
                      cursor: "pointer",
                      fontWeight: 600
                    }}
                  >
                    {showPassword ? translations.hide : translations.show}
                  </button>
                </div>
              </label>

              {error && (
                <p role="alert" style={{ color: "#d93025", fontSize: 13 }}>
                  {error}
                </p>
              )}

              {success && (
                <p style={{ color: "#188038", fontSize: 13 }}>
                  {success}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  marginTop: 22,
                  border: 0,
                  borderRadius: 24,
                  padding: "13px 20px",
                  background: loading ? emailTheme.border : emailTheme.accent,
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: loading ? "wait" : "pointer",
                  transition: "background 160ms ease, box-shadow 160ms ease",
                  boxShadow: `0 2px 5px ${emailTheme.accent}33`
                }}
              >
                {loading ? translations.signingIn : translations.signIn}
              </button>
            </form>

            <p style={{ margin: "22px 0 0", color: "#80868b", fontSize: 12 }}>
              {translations.existingAccount}
            </p>
          </section>
        </div>
      )}
    </main>
  );
}

const styles = {
  dashboard: {
    display: "grid",
    gridTemplateColumns: "220px minmax(0, 1fr)",
    gap: 24,
    width: "min(1200px, 94%)",
    margin: "32px auto",
    minHeight: "65vh",
    alignItems: "start"
  },
  sidebar: {
    background: "var(--theme-card)",
    border: "1px solid var(--theme-border)",
    borderRadius: 14,
    padding: 18,
    minHeight: 300
  },
  sidebarButton: {
    width: "100%",
    border: 0,
    borderRadius: 9,
    background: "var(--theme-tint)",
    color: "var(--theme-accent)",
    fontWeight: 700,
    textAlign: "left",
    padding: "13px 14px",
    cursor: "pointer"
  },
  sidebarInfo: {
    marginTop: 35,
    color: "#475569",
    fontSize: 13,
    lineHeight: 1.6
  },
  driveMain: {
    background: "var(--theme-card)",
    border: "1px solid var(--theme-border)",
    borderRadius: 14,
    padding: 24,
    minWidth: 0
  },
  driveHeading: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 16
  },
  driveTitle: {
    margin: 0,
    fontSize: 27,
    color: "var(--theme-text)"
  },
  driveSubtitle: {
    color: "#64748b",
    margin: "6px 0 0"
  },
  toolbar: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap"
  },
  primaryButton: {
    background: "var(--theme-accent)",
    color: "#fff",
    border: 0,
    borderRadius: 8,
    padding: "11px 16px",
    fontWeight: 700,
    cursor: "pointer"
  },
  secondaryButton: {
    background: "var(--theme-card)",
    color: "var(--theme-text)",
    border: "1px solid var(--theme-border)",
    borderRadius: 8,
    padding: "11px 16px",
    fontWeight: 600,
    cursor: "pointer"
  },
  breadcrumbs: {
    margin: "25px 0",
    borderBottom: "1px solid var(--theme-border)",
    paddingBottom: 14,
    color: "#64748b",
    fontSize: 14
  },
  breadcrumbButton: {
    border: 0,
    background: "transparent",
    color: "var(--theme-accent)",
    cursor: "pointer",
    fontWeight: 600
  },
  sectionHeading: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    margin: "24px 0 14px",
    color: "var(--theme-text)"
  },
  folderGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
    gap: 12
  },
  folderCard: {
    border: "1px solid var(--theme-border)",
    borderRadius: 10,
    padding: 12,
    minWidth: 0
  },
  folderOpen: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: 10,
    border: 0,
    background: "transparent",
    cursor: "pointer",
    textAlign: "left",
    padding: 4
  },
  itemName: {
    overflowWrap: "anywhere",
    color: "var(--theme-text)",
    fontWeight: 600
  },
  itemActions: {
    display: "flex",
    gap: 12,
    marginTop: 12
  },
  fileTable: {
    border: "1px solid var(--theme-border)",
    borderRadius: 10,
    overflowX: "auto"
  },
  fileHeader: {
    display: "grid",
    gridTemplateColumns: "minmax(180px, 2fr) 80px 120px minmax(190px, 1.5fr)",
    gap: 10,
    padding: 12,
    background: "var(--theme-tint)",
    fontWeight: 700,
    color: "#64748b",
    fontSize: 12,
    minWidth: 600
  },
  fileRow: {
    display: "grid",
    gridTemplateColumns: "minmax(180px, 2fr) 80px 120px minmax(190px, 1.5fr)",
    gap: 10,
    alignItems: "center",
    padding: 12,
    borderTop: "1px solid var(--theme-border)",
    color: "#475569",
    fontSize: 13,
    minWidth: 600
  },
  fileName: {
    overflowWrap: "anywhere",
    color: "var(--theme-text)"
  },
  fileActions: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap"
  },
  emptyText: {
    color: "#94a3b8",
    fontSize: 14
  },
  emptyBox: {
    textAlign: "center",
    border: "1px dashed var(--theme-border)",
    borderRadius: 12,
    padding: 35,
    color: "#64748b"
  },
  notice: {
    color: "#64748b",
    padding: 12
  },
  error: {
    background: "#fef2f2",
    color: "#b91c1c",
    borderRadius: 8,
    padding: 12
  },
  success: {
    background: "var(--theme-tint)",
    color: "var(--theme-accent)",
    borderRadius: 8,
    padding: 12
  }
};