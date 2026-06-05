import jwt from "jsonwebtoken"
import User from "../model/User.js"
import "dotenv/config"


const protectRoute = async (req, res, next) => {
    if (!req.headers.authorization || !req.headers.authorization.startsWith("Bearer")) {
        return res.status(401).json({ message: "No authencation token, access denied" })
    }

    const token = req.headers.authorization.split(" ")[1]
    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET)
        console.log("Code: ", decode)
        const user = await User.findById(decode.userId).select("-password")
        if (!user) return res.status(401).json({ message: "Token to valid" })
        req.user = user
    console.log("Request User: ", req.user)
        return next()
    } catch (error) {
        console.error("Auth middleware error:", error)
        return res.status(401).json({ message: "Not authorized" })
    }
}

export default protectRoute;