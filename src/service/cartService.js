import { Op } from "sequelize"
import CartItem from "../models/Cart/cart-items.js"
import Cart from "../models/Cart/cart.js"
import Logger from "../utils/logger.js"
import sequelize from "../config/database.js"

export const createCart = async (user) => {
    try {
        if (!user) return "No user provided"
        const cart = await Cart.create({ user_id: user?.id })
        if (cart) return "Cart created successfully!"
    } catch (error) {
        Logger.error("Failed to create cart", { userId: user?.id, error: error?.message })
        return "Failed to create cart"
    }
}

export const CartService = () => {
    // get all cart items  
    const getAllCartItems = async (req, res) => {
        // console.log('req: ', req.user);
        try {
            const { rows, count } = await CartItem.findAndCountAll()
            const data = { items: rows, total: count }
            return res.status(302).json({ data: data, message: "Cart Items fetched successfully!" })
        } catch (error) {
            Logger.error("Failed to fetch cart items")
            return res.status(500).json({ success: false, error: error?.message })
        }
    }

    // Add to cart items
    const addToCart = async (req, res) => {
        const items = req.body.cartItems;

        const trx = await sequelize.transaction();
        try {
            const alreadyExists = await CartItem.findAll({
                where: {
                    id: {
                        [Op.in]: items,
                    },
                },
                transaction: trx,
            });

            if (alreadyExists.length !== items.length) {
                const existingIds = alreadyExists.map((item) => item.id);
                const newItems = items.filter((id) => !existingIds.includes(id));

                await CartItem.bulkCreate(
                    newItems.map((id) => ({
                        userId: req.user.id,
                        productId: id,
                    })),
                    { transaction: trx }
                );
            }

            await trx.commit();
            return res.status(200).json({ message: "Items added to cart" });
        } catch (error) {
            // console.log("error: ", error);
            await trx.rollback();
            Logger.error(error);
            return res.status(500).json({ message: "Something went wrong" });
        }
    };


    // remove from cart
    const removeItem = async (req, res) => {
        const bookingIds = Array.isArray(req.body.bookingIds)
            ? req.body.bookingIds
            : [req.body.bookingIds];

        const trx = await sequelize.transaction();
        try {
            await CartItem.destroy({
                where: {
                    user_id: req.user?.id,
                    id: { [Op.in]: bookingIds },
                },
                transaction: trx,
            });

            const { rows, count } = await CartItem.findAndCountAll({
                where: { user_id: req.user?.id },
                transaction: trx,
            });

            const data = { items: rows, total: count };

            await trx.commit();
            return res.status(200).json({
                data,
                message: "Item(s) removed successfully!",
            });

        } catch (error) {
            await trx.rollback();
            Logger.error("Failed to remove item from cart", {
                userId: req.user?.id,
                error: error?.message,
            });
            return res.status(500).json({
                success: false,
                error: error?.message || "Something went wrong",
            });
        }
    };


    // get cart item by item_id
    // adjust cart item's quantity
    // remove all cart items
    // confirm all 

    return { getAllCartItems, addToCart, removeItem }
}