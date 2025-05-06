
import express from 'express'
const router = express.Router();
import ExtController from '../src/controllers/extApiController.js'


router.get('/countries/:id', ExtController.getCountries)
router.get('/state/:id', ExtController.getStates)
router.get('/district/:id', ExtController.getDistricts)

router.get('/banner', ExtController.getBanners)
router.post('/banner', ExtController.createBanner)
router.put('/banner/:id', ExtController.updateBanner)
router.delete('/banner/:id', ExtController.deleteBanner)

router.get('/version-update', ExtController.getVersionUpdate)
export default router;