import { Router } from "express";
import { CartService } from "../src/service/cartService.js";

const { getAllCartItems, addToCart } = CartService()

const cartRouter = Router()

cartRouter.get("/items", getAllCartItems)
cartRouter.post("/add_item", addToCart)

export default cartRouter;