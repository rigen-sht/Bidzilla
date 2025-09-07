import { Link } from "react-router";
// import { AdsComponent } from "../components/AdsComponent";
import { useSelector } from "react-redux";

export const About = () => {
  const { user } = useSelector((state) => state.auth);
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="bg-white rounded-sm shadow-sm p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">
            About This Project
          </h1>

          <div className="prose max-w-none text-gray-700 leading-relaxed space-y-6">
            <p className="text-lg">
              Welcome to our Bidzilla:Online Auction System - a comprehensive web
              application designed to facilitate online bidding and auctions.
            </p>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Project Purpose
              </h2>
              <p>
     This project was undertaken during our final year, seventh semester, as part of our academic curriculum. It allowed us to practically implement the concepts learned throughout our course by developing a complete web application using modern tools and technologies.
              </p>
            </section>

          { /* <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                For Students
              </h2>
              <p>
                If you're a computer science or related field student working on
                your academic project, you can use this codebase to:
              </p>
              <ul className="list-disc pl-6 mt-3 space-y-2">
                <li>
                  Understand modern web development patterns and practices
                </li>
                <li>Learn how to implement real-time bidding systems</li>
                <li>Study user authentication and authorization</li>
                <li>Explore database design for auction systems</li>
                <li>Learn about responsive design and user experience</li>
              </ul>
            </section> */}

            {/* {!user && <AdsComponent dataAdSlot="1002244889" />} */}

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Key Features
              </h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>User registration and authentication</li>
                <li>Real-time auction bidding</li>
                <li>Item listing and management</li>
                <li>User profile management</li>
                <li>Responsive design for all devices</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Developer
              </h2>
              <p>
                
                This project was developed by  <strong>Krizan Vaidhya, Pranaya Chakradhar and Rigen Shrestha</strong> as part of our final year academic work. It was created to demonstrate modern web development techniques and serve as a helpful resource for other students in their learning journey
              </p>

              <div className="mt-4 p-4 bg-gray-50 rounded-sm">
                <p className="font-medium text-gray-900 mb-2">
                  Connect with the Developer:
                </p>
                <div className="space-y-2">
                 <p>
  <span className="font-medium">GitHub Profiles:</span>
</p>
<ul className="list-disc list-inside space-y-1 mt-1">
  
  <li>
    Krizan Vaidhya :{" "}
    <a
      href="https://github.com/kznvaidya"
      target="_blank"
      rel="noopener noreferrer"
      className="text-blue-600 hover:text-blue-800 underline"
    >
      github.com/kznvaidya
    </a>
  </li>
  <li>
    Pranaya Chakradhar :{" "}
    <a
      href="https://github.com/Pranaya-Chakradhar"
      target="_blank"
      rel="noopener noreferrer"
      className="text-blue-600 hover:text-blue-800 underline"
    >
      github.com/Pranaya-Chakradhar
    </a>
  </li>
  <li>
    Rigen Shrestha :{" "}
    <a
      href="https://github.com/rigen-sht"
      target="_blank"
      rel="noopener noreferrer"
      className="text-blue-600 hover:text-blue-800 underline"
    >
      github.com/rigen-sht
    </a>
  </li>
</ul>

                  <p>
                    <span className="font-medium">Project Repository:</span>{" "}
                    <a
                      href="https://github.com/rigen-sht/Bidzilla-Online-Bidding.git"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                     github.com/rigen-sht/Bidzilla-Online-Bidding.git
                    </a>
                  </p>
                </div>
              </div>
            </section>

            
            <div className="mt-12 pt-8 border-t border-gray-200">
              <p className="text-center">
                Have questions or need support? Feel free to{" "}
                <Link
                  to="/contact"
                  className="text-blue-600 hover:text-blue-800 underline font-medium"
                >
                  contact us
                </Link>{" "}
                for assistance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
