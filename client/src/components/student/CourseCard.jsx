import React, { useContext } from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../../assets/assets'
import { AppContext } from '../../context/AppContext'

const CourseCard = ({ course }) => {

    const { currency, calculateRating } = useContext(AppContext)

    return (
        <Link 
            onClick={() => scrollTo(0, 0)} 
            to={'/course/' + course._id} 
            className="border border-gray-500/30 pb-6 overflow-hidden rounded-lg transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-xl hover:border-gray-400/50 group cursor-pointer"
        >
            <div className="overflow-hidden">
                <img 
                    className="w-full transition-transform duration-300 ease-in-out group-hover:scale-110" 
                    src={course.courseThumbnail} 
                    alt={course.courseTitle}
                    onError={(e) => { 
                        e.target.src = 'https://via.placeholder.com/800x450?text=Course+Image';
                    }}
                />
            </div>
            <div className="p-3 text-left">
                <h3 className="text-base font-semibold transition-colors duration-300 group-hover:text-blue-600">{course.courseTitle}</h3>
                <p className="text-gray-500">{course.educator.name}</p>
                <div className="flex items-center space-x-2">
                    <p>{calculateRating(course)}</p>
                    <div className="flex">
                        {[...Array(5)].map((_, i) => (
                            <img
                                key={i}
                                className="w-3.5 h-3.5"
                                src={i < Math.floor(calculateRating(course)) ? assets.star : assets.star_blank}
                                alt=""
                            />
                        ))}
                    </div>
                    <p className="text-gray-500">({course.courseRatings.length})</p>
                </div>
                <p className="text-base font-semibold text-gray-800">{currency}{(course.coursePrice - course.discount * course.coursePrice / 100).toFixed(2)}</p>
            </div>
        </Link>
    )
}

export default CourseCard