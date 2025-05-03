// i18n.js
import i18next from 'i18next';

i18next.init({
  lng: 'en', // default language
  fallbackLng: 'en', // fallback if translation not found
  resources: {
    en: {
      translation: {
        greeting: "Hello",
        farewell: "Goodbye",
        errormsg: "your id is not valid !",
        successmsgdata: "Your data is inserted successfully",
        successmsgLogin: "Your are logined in successfully",

        successmsgstatus: "Login Successfully",
        subscriptionnotfound : "Subscription is not found !",
        checkapikeynotvalide : "Your API key is not valid !",
        checkapikeyvalide : "Your API key is matched !",
        checkapimsgnotfoundstatus : "All Subscription is not found !",
        checkapimsgfoundstatus : "All Subscription is not found !",
        checkapimsgstatus : "Subscription data get successfully !",
        successmsgdataUpdate : "Data has been updated successfully !",

        slotsnotfound : "Slots is not found !",
        checkapimsgnotfoundstatus : "Data is not found !",
        checkapimsgfoundstatus : "All Slots is not found !",
        checkapimsgstatus : "Slots data get successfully !",
        successmsgdataDeleted : "Data has been deleted successfully !",
        subscriptionNotExits : "Id does not exit !",
        statusgetAllData: "Get all data successfully !",
        statusGetAllDataNotfound : "Data is not found !",
        slotisnotvalid: "Enter slot is not valid",
        dataAllreadyExits : "Data is already exits !", 
        zonedataAllreadyExits : "Zone are not found !", 
        Slotscheckapimsgnotfoundstatus : "Data is not found !",
        
        
      }
    },
    hi: {
      translation: {
        greeting: "नमस्ते",
        farewell: "अलविदा",
        errormsg: "आपका आईडी मान्य नहीं है!",
        successmsgdata: "आपका डेटा सफलतापूर्वक दर्ज किया गया है",
        successmsgLogin: "आप सफलतापूर्वक लॉग इन हो गए हैं",
        successmsgstatus: "लॉगिन सफल रहा",
        subscriptionnotfound: "सदस्यता नहीं मिली!",
        checkapikeynotvalide: "आपकी API कुंजी मान्य नहीं है!",
        checkapikeyvalide: "आपकी API कुंजी मेल खा गई है!",
        checkapimsgnotfoundstatus: "कोई सदस्यता नहीं मिली!",
        checkapimsgfoundstatus: "कोई सदस्यता नहीं मिली!",
        checkapimsgstatus: "सदस्यता डेटा सफलतापूर्वक प्राप्त हुआ!"
      }
    },
    sa: {
      translation: {
        greeting: "नमः",
        farewell: "विदा",
        errormsg: "भवतः परिचयसंख्या मान्यतां न प्राप्नोति!",
        successmsgdata: "भवतः डेटा सफलतया समाविष्टम् अभवत्",
        successmsgLogin: "भवतः सफलतया प्रवेशनं जातम्",
        successmsgstatus: "सफलतया प्रविष्टिः सम्पन्ना",
        subscriptionnotfound: "सदस्यता न लब्धा!",
        heckapikeynotvalide: "भवतः एपी-कुंजी अमान्या अस्ति!",
        checkapikeyvalide: "भवतः एपी-कुंजी यथावत् अस्ति!",
        checkapimsgnotfoundstatus: "सर्वाः सदस्यताः न लब्धाः!",
        checkapimsgfoundstatus: "सर्वाः सदस्यताः न लब्धाः!",
        checkapimsgstatus: "सदस्यता-सङ्ग्रहः सफलतया प्राप्तः!"

      }
    }
  }
});

export default i18next;
