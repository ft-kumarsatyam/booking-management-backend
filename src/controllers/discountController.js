import Discount from "../models/Discounts/discount.model.js";

export class DiscountController {
  constructor() {}

  static async getPlayerTypes(req, res) {
    try {
      const player_types = await Discount.findAll();
      // console.log('player_types: ', player_types);
      return res.status(200).json({
        success: true,
        message: "Player types fetched successfully",
        data: player_types
      });
    } catch (error) {
        // console.log('error: ', error);
        throw new Error(error.message);
    }
  }
}
