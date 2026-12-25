// type CapacitorConfig = {
//   appId?: string;
//   appName?: string;
//   webDir?: string;
//   backgroundColor?: string;
//   server?: {
//     url?: string;
//     cleartext?: boolean;
//     androidScheme?: string;
//     allowNavigation?: string[];
//   };
//   android?: {
//     allowMixedContent?: boolean;
//     backgroundColor?: string;
//   };
//   plugins?: Record<string, Record<string, unknown>>;
// };

// const PRODUCTION_HOST = "vendor.juone.in";
// // For testing against your laptop, e.g. CAP_DEV_URL=http://192.168.1.10:3000
// const devUrl = process.env.CAP_DEV_URL;

// const config: CapacitorConfig = {
//   appId: "com.juone.juvendor",
//   appName: "JuVendor",
//   webDir: "www",
//   backgroundColor: "#FFFAF6",
//   server: {
//     url: devUrl ?? `https://${PRODUCTION_HOST}`,
//     cleartext: Boolean(devUrl),
//     androidScheme: "https",
//     allowNavigation: [
//       PRODUCTION_HOST,
//       "*.firebaseapp.com",
//       "*.googleapis.com",
//       "*.cashfree.com",
//     ],
//   },
//   android: {
//     allowMixedContent: false,
//     backgroundColor: "#FFFAF6",
//   },
//   plugins: {
//     FirebaseAuthentication: {
//       skipNativeAuth: true,
//       providers: ["phone"],
//     },
//     SplashScreen: {
//       launchShowDuration: 1200,
//       backgroundColor: "#F47B20",
//       showSpinner: false,
//     },
//     StatusBar: {
//       style: "DARK",
//       backgroundColor: "#FFFAF6",
//     },
//   },
// };

// export default config;







type CapacitorConfig = {
  appId?: string;
  appName?: string;
  webDir?: string;
  backgroundColor?: string;
  server?: {
    url?: string;
    cleartext?: boolean;
    androidScheme?: string;
    allowNavigation?: string[];
  };
  android?: {
    allowMixedContent?: boolean;
    backgroundColor?: string;
  };
  plugins?: Record<string, Record<string, unknown>>;
};

const PRODUCTION_HOST = "vendor.juone.in";
// For testing against your laptop, e.g. CAP_DEV_URL=http://192.168.1.10:3000
const devUrl = process.env.CAP_DEV_URL;

const config: CapacitorConfig = {
  appId: "com.juone.juvendor",
  appName: "JuVendor",
  webDir: "www",
  backgroundColor: "#FFFAF6",
  server: {
    url: devUrl ?? `https://${PRODUCTION_HOST}`,
    cleartext: Boolean(devUrl),
    androidScheme: "https",
allowNavigation: [
  PRODUCTION_HOST,
  "*.firebaseapp.com",
  "*.googleapis.com",
  "*.gstatic.com",
  "*.google.com",
  "*.recaptcha.net",
  "checkout.razorpay.com",
  "api.razorpay.com",
  "*.razorpay.com",
],
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#FFFAF6",
  },
  plugins: {
    FirebaseAuthentication: {
      skipNativeAuth: true,
      providers: ["phone"],
    },
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: "#F47B20",
      showSpinner: false,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#FFFAF6",
    },
  },
};

export default config;
