// middleware/apiKey.js
import i18next from 'i18next';
import dotenv from 'dotenv';

dotenv.config();

const verifyApiKey = (req, res, next) => {

    const apiKey = req.headers['x-api-key'];
    // console.log("Api key matched =")
    // console.log(apiKey)
    // console.log(process.env.API_SECRECT_KEY)
    if (apiKey === process.env.API_SECRECT_KEY) {
      return next();
    }
    return res.status(403).json({ message: i18next.t('checkapikeynotvalide') });
    
  };
  
export default verifyApiKey;

  
