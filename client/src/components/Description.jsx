
import React from "react";
import { assets } from "../assets/assets";
import { motion } from "motion/react";

const Description = () => {
  return (
    <motion.div
      initial={{ opacity: 0.2, y: 100 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
      viewport={{ once: true }}
      className="flex flex-col items-center justify-center my-24 p-6 md:px-28"
    >
      <h1 className="text-3xl sm:text-4xl font-semibold mb-2 text-center">
        Managing Mahakumbh Crowd with Precision
      </h1>
      <p className="text-gray-500 mb-8 text-center">
        Real-time monitoring and AI-powered insights for safe pilgrimage
      </p>
      <div className="flex flex-col gap-5 md:gap-14 md:flex-row items-center">
        <img
          src={assets.MkdroneView}
          alt="mahakumbh-crowd-sample"
          className=" h-65 w-90 xl:w-96 rounded-lg mb-4rem"
        />
        <div>
          <h2 className="text-3xl font-medium max-w-lg mb-4">
            Smart Surveillance for the World's Largest Gathering
          </h2>
          <p className="text-gray-600 mb-4">
            At Mahakumbh, where millions of devotees gather for a sacred
            experience, crowd management becomes crucial. Our AI-powered
            platform ensures safety by tracking movement, density, and potential
            risks in real-time.
          </p>
          <p className="text-gray-600 mb-4">
            From alerting authorities about congestion zones to guiding pilgrims
            through optimized routes, our system transforms crowd control into a
            seamless operation—keeping the spirit of the event alive while
            ensuring everyone’s safety.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default Description;
