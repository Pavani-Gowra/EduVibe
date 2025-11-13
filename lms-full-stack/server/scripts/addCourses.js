import 'dotenv/config'
import connectDB from '../configs/mongodb.js'
import connectCloudinary from '../configs/cloudinary.js'
import Course from '../models/Course.js'
import User from '../models/User.js'
import { v2 as cloudinary } from 'cloudinary'
import fs from 'fs'
import path from 'path'

const courses = [
  {
    courseTitle: "Machine Learning Fundamentals",
    courseDescription: "Learn Machine Learning from Scratch.This course covers the basics of machine learning, including supervised and unsupervised learning, regression, classification, and real-world applications.By the end of this course, you will understand the core concepts of ML and be able to implement basic models using Python and popular ML libraries.Understand supervised and unsupervised learning.Work with datasets and features.Build and evaluate ML models.",
    courseThumbnail: "https://images.unsplash.com/photo-1581090700227-7f36ff8c3f1e?auto=format&fit=crop&w=800&q=80",
    coursePrice: 89.99,
    isPublished: true,
    discount: 20,
    educator: "605c72efb3f1c2b1f8e4e1a6",
    courseRatings: [],
    enrolledStudents: [],
    courseContent: [
      {
        chapterId: "chapter1",
        chapterOrder: 1,
        chapterTitle: "Introduction to Machine Learning",
        chapterContent: [
          {
            lectureId: "lecture1",
            lectureTitle: "What is Machine Learning?",
            lectureDuration: 600,
            lectureUrl: "https://youtu.be/mNB8NlwhAgg",
            isPreviewFree: true,
            lectureOrder: 1
          },
          {
            lectureId: "lecture2",
            lectureTitle: "Supervised vs Unsupervised Learning",
            lectureDuration: 750,
            lectureUrl: "https://youtu.be/D9-UGlvWbaA",
            isPreviewFree: false,
            lectureOrder: 2
          }
        ]
      },
      {
        chapterId: "chapter2",
        chapterOrder: 2,
        chapterTitle: "Building Your First ML Models",
        chapterContent: [
          {
            lectureId: "lecture3",
            lectureTitle: "Linear Regression with Python",
            lectureDuration: 800,
            lectureUrl: "https://youtu.be/R15LjD8aCzc",
            isPreviewFree: true,
            lectureOrder: 1
          },
          {
            lectureId: "lecture4",
            lectureTitle: "Classification with Decision Trees",
            lectureDuration: 900,
            lectureUrl: "https://youtu.be/jikhf_BnBIA",
            isPreviewFree: false,
            lectureOrder: 2
          }
        ]
      }
    ]
  },
  {
    courseTitle: "React Development for Beginners",
    courseDescription: "Master the fundamentals of modern web development using ReactJS. This project-based course will take you from setting up your first application to understanding core concepts like Components, Props, and State Management using Hooks. By the end, you'll be ready to build dynamic and responsive user interfaces. Understand how to build modular components. Learn to manage data flow with Props and State. Build modern, interactive UIs.",
    courseThumbnail: "/home/manasa/Downloads/react.jpg",
    coursePrice: 129.99,
    isPublished: true,
    discount: 15,
    educator: "605c72efb3f1c2b1f8e4e1a6",
    courseRatings: [],
    enrolledStudents: [],
    courseContent: [
      {
        chapterId: "chapter1",
        chapterOrder: 1,
        chapterTitle: "The React Fundamentals",
        chapterContent: [
          {
            lectureId: "lecture1",
            lectureTitle: "What is React.js?",
            lectureDuration: 600,
            lectureUrl: "https://youtu.be/SqcY0GlETPk?si=SXR_ISj8gFlJ8cfL",
            isPreviewFree: true,
            lectureOrder: 1
          },
          {
            lectureId: "lecture2",
            lectureTitle: "Setting up your First React App",
            lectureDuration: 269,
            lectureUrl: "https://www.youtube.com/watch?v=HWpjpq2ux04",
            isPreviewFree: true,
            lectureOrder: 2
          }
        ]
      },
      {
        chapterId: "chapter2",
        chapterOrder: 2,
        chapterTitle: "Core React Concepts (Props & State)",
        chapterContent: [
          {
            lectureId: "lecture3",
            lectureTitle: "Components and Props in React",
            lectureDuration: 729,
            lectureUrl: "https://www.youtube.com/watch?v=uvEAvxWvwOs",
            isPreviewFree: false,
            lectureOrder: 1
          },
          {
            lectureId: "lecture4",
            lectureTitle: "State Management with useState Hook",
            lectureDuration: 945,
            lectureUrl: "https://www.youtube.com/watch?v=O6P86uwfdR0",
            isPreviewFree: false,
            lectureOrder: 2
          }
        ]
      }
    ]
  }
]

// Helper function to upload image to Cloudinary if it's a local path
const uploadImageIfLocal = async (imagePath) => {
  // If it's already a URL, return it
  if (imagePath && (imagePath.startsWith('http://') || imagePath.startsWith('https://'))) {
    return imagePath;
  }
  
  // If it's a local file path, upload to Cloudinary
  if (imagePath && fs.existsSync(imagePath)) {
    try {
      await connectCloudinary()
      console.log(`Uploading local image to Cloudinary: ${imagePath}`)
      const result = await cloudinary.uploader.upload(imagePath, {
        folder: 'eduvibe/courses',
        resource_type: 'image'
      })
      console.log(`Image uploaded successfully: ${result.secure_url}`)
      return result.secure_url
    } catch (error) {
      console.error(`Error uploading image: ${error.message}`)
      // Return a placeholder if upload fails
      return 'https://via.placeholder.com/800x450?text=Course+Image'
    }
  }
  
  // Return placeholder if path is invalid
  return imagePath || 'https://via.placeholder.com/800x450?text=Course+Image'
}

const addCourses = async () => {
  try {
    // Connect to database
    await connectDB()
    console.log('Connected to database')

    // Check if educator exists, if not create a default one
    let educator = await User.findOne({ _id: courses[0].educator })
    
    if (!educator) {
      // Create a default educator user if it doesn't exist
      educator = await User.create({
        _id: courses[0].educator,
        name: "Default Educator",
        email: "educator@eduvibe.com",
        imageUrl: "https://via.placeholder.com/150"
      })
      console.log('Created default educator:', educator._id)
    } else {
      console.log('Found existing educator:', educator._id)
    }

    // Check if courses already exist
    const existingCourses = await Course.find({ 
      courseTitle: { $in: courses.map(c => c.courseTitle) } 
    })

    if (existingCourses.length > 0) {
      console.log('Some courses already exist. Skipping duplicates...')
      const existingTitles = existingCourses.map(c => c.courseTitle)
      courses.forEach(course => {
        if (existingTitles.includes(course.courseTitle)) {
          console.log(`Course "${course.courseTitle}" already exists, skipping...`)
        }
      })
    }

    // Process courses: upload local images and update existing courses
    for (const courseData of courses) {
      // Check if course exists
      const existingCourse = await Course.findOne({ courseTitle: courseData.courseTitle })
      
      // Upload thumbnail if it's a local path
      const thumbnailUrl = await uploadImageIfLocal(courseData.courseThumbnail)
      
      if (existingCourse) {
        // Update existing course if thumbnail changed
        if (existingCourse.courseThumbnail !== thumbnailUrl) {
          existingCourse.courseThumbnail = thumbnailUrl
          await existingCourse.save()
          console.log(`Updated thumbnail for existing course: ${courseData.courseTitle}`)
        } else {
          console.log(`Course "${courseData.courseTitle}" already exists with same thumbnail, skipping...`)
        }
      } else {
        // Add new course
        courseData.courseThumbnail = thumbnailUrl
        const newCourse = await Course.create(courseData)
        console.log(`Successfully added course: ${newCourse.courseTitle}`)
      }
    }

    console.log('Script completed successfully!')
    process.exit(0)

  } catch (error) {
    console.error('Error adding courses:', error)
    process.exit(1)
  }
}

addCourses()

