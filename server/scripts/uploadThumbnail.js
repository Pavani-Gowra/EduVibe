import 'dotenv/config'
import connectDB from '../configs/mongodb.js'
import connectCloudinary from '../configs/cloudinary.js'
import Course from '../models/Course.js'
import { v2 as cloudinary } from 'cloudinary'

const uploadThumbnailAndUpdate = async () => {
  try {
    // Connect to database and Cloudinary
    await connectDB()
    await connectCloudinary()
    
    console.log('Connected to database and Cloudinary')
    
    // Find the React course
    const course = await Course.findOne({ courseTitle: "React Development for Beginners" })
    
    if (!course) {
      console.log('Course not found')
      process.exit(1)
    }
    
    // Check if thumbnail is already a URL (not a local path)
    if (course.courseThumbnail && !course.courseThumbnail.startsWith('/')) {
      console.log('Course already has a valid thumbnail URL:', course.courseThumbnail)
      process.exit(0)
    }
    
    const imagePath = '/home/manasa/Downloads/react.jpg'
    
    console.log('Uploading image to Cloudinary...')
    
    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(imagePath, {
      folder: 'eduvibe/courses',
      resource_type: 'image'
    })
    
    console.log('Image uploaded successfully:', result.secure_url)
    
    // Update course with Cloudinary URL
    course.courseThumbnail = result.secure_url
    await course.save()
    
    console.log('Course thumbnail updated successfully!')
    console.log('New thumbnail URL:', course.courseThumbnail)
    
    process.exit(0)
    
  } catch (error) {
    console.error('Error uploading thumbnail:', error)
    process.exit(1)
  }
}

uploadThumbnailAndUpdate()

