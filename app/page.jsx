"use client";

import { Suspense, useEffect, useState } from "react";

import Navbar from "./_components/Navbar";
import Hero from "./_components/Hero";
import AboutUs from "./_components/AboutUs";
import Features from "./_components/Features";
import Explore from "./_components/Explore";
import WhyBlogotypo from "./_components/WhyBlogotypo";

import Footer from "@components/Footer";
import ExploreSkeleton from "@components/Skeletons/ExploreSkeleton";
import { getPopularBlogs } from "@actions/blog/recommend/getPopularBlogs";

const Home = () => {
  const [popularBlogs, setPopularBlogs] = useState([]);

  const fetchPopularBlogs = async () => {
    try {
      const result = await getPopularBlogs({ blogLimit: 10 });

      if (result.success) {
        setPopularBlogs(result.data);
      }
    } catch (error) {
      console.log("Error while fetching popular blogs:", error);
    }
  };

  useEffect(() => {
    fetchPopularBlogs();
  }, []);

  return (
    <div className="flex flex-col max-md:gap-2 md:gap-4">
      <Navbar />
      <Hero />
      <AboutUs />
      <Features />
      <Suspense fallback={<ExploreSkeleton />}>
        <Explore popularBlogs={popularBlogs} />
      </Suspense>
      <WhyBlogotypo />
      <Footer />
    </div>
  );
};

export default Home;
