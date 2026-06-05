import express from "express"
import cloudinary from "../lib/cloudinary.js"
import Book from "../model/Book.js"
import protectRoute from "../middleware/auth.middleware.js"

const bookRoutes = express.Router()

bookRoutes.post("/", protectRoute, async(req, res) => {
    try {
        const { title, caption, rating, image } = req.body
        if(!image || !title || !caption || !rating){
            return res.status(400).json({ message: "Please provide all fields"})
        }
      const uploadResponse = await cloudinary.uploader.upload(image)
      const imageUrl = uploadResponse.secure_url

      const newBook = new Book({
        title,
        caption,
        rating,
        image: imageUrl,
        user: req.user._id,
      })
      await newBook.save()
      return res.status(201).json(newBook)
    } catch (error) {
        console.log("Error creating book")
        return res.status(500).json({ message: error.message})
    }
})

bookRoutes.get("/", protectRoute, async(req, res) => {
    try {
        const page = req.query.page || 1
        const limit = req.query.limit || 5
        const skip = (page - 1) * limit
        const books = await Book.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("user", "username profileImage")
        return res.status(200).json({
            books,
            currentPage: page,
            totalBooks: await Book.countDocuments(),
            totalPages: Math.ceil(await Book.countDocuments() / limit)
        })
    } catch (error) {
        console.log("Error in getting books", error.message)
        return res.status(500).json({ message: "Interval server error"})
    }
})


bookRoutes.delete("/:id", protectRoute, async(req, res) => {
    try {
        const book = await Book.findById(req.params.id)
        if (!book) {
            return res.status(404).json({ message: "Book not found" })
        }
        if(book.user.toString() !== req.user._id.toString()){
            return res.status(403).json({ message: "You are not authorized to delete this book" })
        }
        // Delete the image from Cloudinary
        if(book.image && book.image.includes("cloudinary")){
            try{
                const publicId = book.image.split("/").slice(-1)[0].split(".")[0]
                await cloudinary.uploader.destroy(publicId)
            }catch(error){
                console.log("Error deleting image from Cloudinary", error.message)
                return res.status(500).json({ message: `Interval server error ${error.message}` })
            }
        }
        await Book.findByIdAndDelete(req.params.id)
        return res.status(200).json({ message: "Book deleted successfully" })
    } catch (error) {
        console.log("Error in deleting book", error.message)
        return res.status(500).json({ message: "Interval server error" })
    }
})

//get recommended books by the logged in user
bookRoutes.get("/user", protectRoute, async(req, res) => {
    try {
        const books = await Book.find({ user: req.user._id }).sort({ createdAt: -1 })
        return res.status(200).json({ books })
    } catch (error) {
        console.log("Error in getting recommended books", error.message)
        return res.status(500).json({ message: "Interval server error" })
    }
})
export default bookRoutes;


